import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  BookOpen,
  ChevronRight,
  LoaderCircle,
  Mic,
  Send,
  Square,
  Trash2,
  Volume2,
  X,
} from "lucide-react";
import { API_URL } from "../config";
import { startRecording, transcribe } from "../lib/record";
import Logo from "./Logo";
import "./ChatBot.css";

const GREETING = "Namaste. Ask me anything about the Bhagavad Gita.";

const SUGGESTIONS = [
  "I feel anxious about results",
  "What is karma yoga?",
  "Explain Gita 2.47",
  "मुझे क्रोध आता है, क्या करूँ?",
];

// The server rejects longer messages, including earlier replies sent as history.
const MAX_LENGTH = 4000;

const hasDevanagari = (text) => /[\u0900-\u097F]/.test(text);
const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function micProblem(err) {
  if (err.name === "NotAllowedError" || err.name === "SecurityError") {
    return "The microphone is blocked. Allow it in your browser's site settings, or type your question.";
  }
  if (err.name === "NotFoundError") {
    return "No microphone was found. You can type your question instead.";
  }
  return "Voice input is not available here. You can type your question instead.";
}

function ChatBot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  // "idle" | "starting" | "recording" | "transcribing"
  const [mic, setMic] = useState("idle");
  const [speaking, setSpeaking] = useState(null);

  const listRef = useRef(null);
  const inputRef = useRef(null);
  const launcherRef = useRef(null);
  const wasOpen = useRef(false);
  // Bumped to make late results from a cleared chat, old recording or old speech be ignored.
  const chatId = useRef(0);
  const voice = useRef({ id: 0, recorder: null });
  const speechId = useRef(0);

  const stopSpeaking = () => {
    speechId.current += 1;
    window.speechSynthesis?.cancel();
    window.dispatchEvent(new Event("gm-voice-off"));
    setSpeaking(null);
  };

  const cancelRecording = () => {
    voice.current.id += 1;
    voice.current.recorder?.stop();
    voice.current.recorder = null;
    setMic("idle");
  };

  const close = () => {
    stopSpeaking();
    cancelRecording();
    setOpen(false);
  };

  const clearChat = () => {
    chatId.current += 1;
    stopSpeaking();
    setMessages([]);
    setLoading(false);
    setError("");
    inputRef.current?.focus();
  };

  // Release the microphone and the voice if the whole component goes away.
  useEffect(() => {
    const recording = voice.current;
    return () => {
      recording.id += 1;
      recording.recorder?.stop();
      window.speechSynthesis?.cancel();
    };
  }, []);

  useEffect(() => {
    if (open) inputRef.current?.focus();
    else if (wasOpen.current) launcherRef.current?.focus();
    wasOpen.current = open;
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event) => {
      if (event.key !== "Escape" || event.isComposing) return;
      speechId.current += 1;
      window.speechSynthesis?.cancel();
      voice.current.id += 1;
      voice.current.recorder?.stop();
      voice.current.recorder = null;
      setSpeaking(null);
      setMic("idle");
      setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  // Bring the start of the newest message into view, so long replies read from the top.
  useEffect(() => {
    const list = listRef.current;
    const last = list?.lastElementChild;
    if (!last) return;
    list.scrollTo({
      top: messages.length || loading || error ? last.offsetTop - 12 : 0,
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  }, [messages, loading, error, open]);

  // Let the question box grow with its text.
  useEffect(() => {
    const box = inputRef.current;
    if (!box) return;
    box.style.height = "auto";
    box.style.height = `${box.scrollHeight + 2}px`;
  }, [input, open]);

  const send = async (question) => {
    const text = question.trim();
    if (!text || loading) return;

    const id = chatId.current;
    const next = [...messages, { role: "user", text }];
    setMessages(next);
    setInput("");
    setError("");
    setLoading(true);
    inputRef.current?.focus();

    try {
      const response = await fetch(`${API_URL}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // The server accepts 20 messages; keep the latest, starting with a question.
        body: JSON.stringify({
          messages: next
            .slice(-19)
            .map((m) => ({ role: m.role, text: m.text.slice(0, MAX_LENGTH) })),
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.reply) throw new Error(data.message);
      if (id !== chatId.current) return;
      setMessages([
        ...next,
        { role: "model", text: data.reply, sources: data.sources, steps: data.steps },
      ]);
    } catch (err) {
      if (id !== chatId.current) return;
      // Drop the unanswered question and put it back in the box to retry.
      setMessages(messages);
      setInput(text);
      // A TypeError is a network failure; its browser wording means little to people.
      setError(
        (err.name !== "TypeError" && err.message) ||
          "Mitra could not answer. Please try again."
      );
    } finally {
      if (id === chatId.current) setLoading(false);
    }
  };

  const toggleMic = async () => {
    if (mic === "recording") {
      voice.current.recorder?.stop();
      return;
    }
    if (mic !== "idle") return;

    const id = ++voice.current.id;
    const stale = () => id !== voice.current.id;
    stopSpeaking();
    setError("");
    setMic("starting");

    let recorder;
    try {
      recorder = await startRecording();
    } catch (err) {
      if (stale()) return;
      setMic("idle");
      setError(micProblem(err));
      return;
    }
    // Closed while the browser was still asking for permission.
    if (stale()) {
      recorder.stop();
      return;
    }
    voice.current.recorder = recorder;
    setMic("recording");

    try {
      // Resolves on the second click, or when the recording time limit is reached.
      const blob = await recorder.done;
      if (stale()) return;
      voice.current.recorder = null;
      setMic("transcribing");
      const words = (await transcribe(blob, "question"))?.trim();
      if (stale()) return;
      if (!words) throw new Error("I did not catch any words. Please try again.");
      setInput((current) => `${current} ${words}`.trim().slice(0, MAX_LENGTH));
      inputRef.current?.focus();
    } catch (err) {
      if (stale()) return;
      setError(
        (err.name !== "TypeError" && err.message) ||
          "Your recording could not be written down. Please try again."
      );
    }
    setMic("idle");
  };

  const toggleSpeech = (index, text) => {
    const wasSpeaking = speaking === index;
    stopSpeaking();
    if (wasSpeaking) return;

    const id = speechId.current;
    const lang = hasDevanagari(text) ? "hi-IN" : "en-IN";
    // Some browsers cut long utterances short, so speak a sentence or so at a time.
    const parts = text.match(/[^.!?।॥\n]+(?:[.!?।॥]+(?=\s|$)|[.!?।॥\n]*)/g) || [text];
    const chunks = parts.reduce((list, part) => {
      const last = list[list.length - 1];
      if (last && last.length + part.length < 180) list[list.length - 1] = last + part;
      else list.push(part);
      return list;
    }, []);

    const finish = () => {
      if (id !== speechId.current) return;
      window.dispatchEvent(new Event("gm-voice-off"));
      setSpeaking(null);
    };
    window.dispatchEvent(new Event("gm-voice-on"));
    setSpeaking(index);
    chunks.forEach((chunk, i) => {
      const utterance = new SpeechSynthesisUtterance(chunk);
      utterance.lang = lang;
      utterance.onerror = finish;
      if (i === chunks.length - 1) utterance.onend = finish;
      window.speechSynthesis.speak(utterance);
    });
  };

  // On a phone the chat fills the screen, so get out of the way of the opened verse.
  const openVerse = () => {
    if (window.matchMedia("(max-width: 519px)").matches) close();
  };

  const submit = (event) => {
    event.preventDefault();
    if (mic === "idle") send(input);
  };

  const onInputKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      submit(event);
    }
  };

  const micLabel =
    mic === "recording" ? "Stop recording" : "Ask by voice";

  return (
    <div className="chatbot">
      {open && (
        <section className="chatbot-window" role="dialog" aria-label="Chat with Mitra">
          <header className="chatbot-header">
            <Logo size={54} />
            <h2>Mitra</h2>
            <p>Your Gita companion</p>
            <button
              type="button"
              className="chatbot-icon chatbot-clear"
              onClick={clearChat}
              disabled={!messages.length}
              aria-label="Clear chat"
              title="Clear chat"
            >
              <Trash2 size={17} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="chatbot-icon chatbot-close"
              onClick={close}
              aria-label="Close chat"
              title="Close chat"
            >
              <X size={19} aria-hidden="true" />
            </button>
          </header>

          <div className="chatbot-messages" ref={listRef} role="log" aria-live="polite">
            {!messages.length && (
              <div className="chatbot-welcome">
                <span className="chatbot-welcome-om" aria-hidden="true">ॐ</span>
                <p>{GREETING}</p>
                <div className="chatbot-suggestions">
                  {SUGGESTIONS.map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      className="chatbot-suggestion"
                      lang={hasDevanagari(suggestion) ? "hi" : undefined}
                      onClick={() => send(suggestion)}
                      disabled={loading || mic !== "idle"}
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((message, index) => (
              <div key={index} className={`chatbot-message chatbot-${message.role}`}>
                <p
                  className="chatbot-text"
                  lang={hasDevanagari(message.text) ? "hi" : undefined}
                >
                  {message.text}
                </p>

                {message.role === "model" && (
                  <>
                    {message.steps?.length > 0 && (
                      <details className="chatbot-steps">
                        <summary>
                          <ChevronRight size={14} aria-hidden="true" />
                          How Mitra found this
                        </summary>
                        <ul>
                          {message.steps.map((step, i) => (
                            <li key={i}>{step}</li>
                          ))}
                        </ul>
                      </details>
                    )}

                    {message.sources?.length > 0 && (
                      <div className="chatbot-sources">
                        {message.sources.map((source) => (
                          <Link
                            key={source.ref}
                            className="chatbot-source"
                            to={`/chapters/${source.chapter}?verse=${source.verse}`}
                            onClick={openVerse}
                          >
                            <span className="chatbot-source-ref">
                              <BookOpen size={13} aria-hidden="true" />
                              Gita {source.ref}
                            </span>
                            <span className="chatbot-source-text">{source.text}</span>
                          </Link>
                        ))}
                      </div>
                    )}

                    {"speechSynthesis" in window && (
                      <button
                        type="button"
                        className="chatbot-speak"
                        onClick={() => toggleSpeech(index, message.text)}
                        aria-label={speaking === index ? "Stop reading" : "Read reply aloud"}
                        title={speaking === index ? "Stop reading" : "Read aloud"}
                      >
                        {speaking === index ? (
                          <Square size={14} aria-hidden="true" />
                        ) : (
                          <Volume2 size={16} aria-hidden="true" />
                        )}
                      </button>
                    )}
                  </>
                )}
              </div>
            ))}

            {loading && (
              <div className="chatbot-thinking">
                <span className="chatbot-mandala" aria-hidden="true">
                  <svg viewBox="0 0 48 48">
                    <circle cx="24" cy="24" r="22" className="chatbot-ring-dotted" />
                    {Array.from({ length: 12 }, (_, i) => (
                      <path
                        key={i}
                        d="M24 4 Q28 9 24 13 Q20 9 24 4Z"
                        transform={`rotate(${i * 30} 24 24)`}
                      />
                    ))}
                  </svg>
                  <b>ॐ</b>
                </span>
                <span>Reflecting…</span>
              </div>
            )}

            {error && (
              <p className="chatbot-error" role="alert">
                {error}
              </p>
            )}
          </div>

          <div className="chatbot-voice-status" role="status">
            {mic === "starting" && "Waiting for the microphone…"}
            {mic === "recording" && (
              <>
                <i aria-hidden="true" />
                Listening… tap the square when you are done.
              </>
            )}
            {mic === "transcribing" && "Writing down your words…"}
          </div>

          <form className="chatbot-form" onSubmit={submit}>
            <button
              type="button"
              className={`chatbot-mic chatbot-mic-${mic}`}
              onClick={toggleMic}
              disabled={mic === "starting" || mic === "transcribing"}
              aria-label={micLabel}
              title={micLabel}
            >
              {mic === "recording" ? (
                <Square size={16} aria-hidden="true" />
              ) : mic === "idle" ? (
                <Mic size={19} aria-hidden="true" />
              ) : (
                <LoaderCircle size={19} className="chatbot-spin" aria-hidden="true" />
              )}
            </button>
            <textarea
              ref={inputRef}
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onInputKeyDown}
              placeholder="Ask with an open heart"
              aria-label="Your question"
              maxLength={MAX_LENGTH}
            />
            <button
              type="submit"
              className="chatbot-send"
              disabled={loading || mic !== "idle" || !input.trim()}
              aria-label="Send question"
              title="Send"
            >
              <Send size={18} aria-hidden="true" />
            </button>
          </form>
        </section>
      )}

      {!open && (
        <button
          ref={launcherRef}
          type="button"
          className="chatbot-launcher"
          onClick={() => setOpen(true)}
          aria-label="Ask Mitra"
        >
          <span className="chatbot-launcher-label" aria-hidden="true">Ask Mitra</span>
          <Logo size={48} />
        </button>
      )}
    </div>
  );
}

export default ChatBot;
