import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, LoaderCircle, Mic, Search, Square } from "lucide-react";
import { API_URL } from "../config";
import { startRecording, transcribe } from "../lib/record";

const FEELINGS = [
  ["Anxious", "I am anxious about how things will turn out"],
  ["Angry", "I am angry and cannot calm down"],
  ["Grieving", "I am grieving someone I lost"],
  ["Lost", "I do not know what my duty or purpose is"],
  ["Afraid", "I am afraid and need courage"],
];

// Finds verses by meaning: pick a feeling, type it or say it.
function HeartVerse() {
  const [query, setQuery] = useState("");
  const [asked, setAsked] = useState("");
  const [verses, setVerses] = useState(null);
  const [status, setStatus] = useState("");
  const [recorder, setRecorder] = useState(null);

  const find = async (text) => {
    if (!text.trim()) return;
    setAsked(text);
    setStatus("Searching…");
    try {
      const response = await fetch(`${API_URL}/api/ai/search?q=${encodeURIComponent(text.slice(0, 300))}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);
      setVerses(data.verses.slice(0, 3));
      setStatus(data.verses.length ? "" : "No verse found. Try other words.");
    } catch (error) {
      setVerses(null);
      setStatus(error.message || "Search is not available right now.");
    }
  };

  const speak = async () => {
    if (recorder) return recorder.stop();
    try {
      const recording = await startRecording();
      setRecorder(recording);
      setStatus("Listening… tap again to stop.");
      const blob = await recording.done;
      setRecorder(null);
      setStatus("Writing that down…");
      const text = await transcribe(blob, "question");
      setQuery(text);
      find(text);
    } catch (error) {
      setRecorder(null);
      setStatus(error.name === "NotAllowedError" ? "Please allow the microphone." : error.message);
    }
  };

  const submit = (event) => {
    event.preventDefault();
    find(query);
  };

  return (
    <section className="dawn-block">
      <span className="kicker">Find a verse</span>
      <h2>How is your heart today?</h2>
      <div className="chips">
        {FEELINGS.map(([name, text]) => (
          <button key={name} type="button" className="chip" aria-pressed={asked === text} onClick={() => find(text)}>
            {name}
          </button>
        ))}
      </div>
      <form className="seek" onSubmit={submit}>
        <Search className="ic" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Or say it in your own words"
          aria-label="What is on your mind"
          maxLength={300}
        />
        <button type="button" className="seek-mic" onClick={speak} aria-label={recorder ? "Stop recording" : "Speak"}>
          {recorder ? <Square className="ic" /> : <Mic className="ic" />}
        </button>
        <button type="submit" className="seek-go" aria-label="Search">
          <ArrowRight className="ic" />
        </button>
      </form>
      <div aria-live="polite">
        {status && (
          <p className="seek-status">
            {status === "Searching…" && <LoaderCircle className="ic spin" />} {status}
          </p>
        )}
        {verses && !status && (
          <div className="answers">
            {verses.map((v) => (
              <Link key={v.ref} to={`/chapters/${v.chapterNumber}?verse=${v.verseNumber}`} className="answer-card">
                <span>Gita {v.ref}</span>
                {v.englishMeaning}
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default HeartVerse;
