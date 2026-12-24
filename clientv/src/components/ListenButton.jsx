import { useEffect, useRef, useState } from "react";
import { LoaderCircle, Square, Volume2 } from "lucide-react";
import { API_URL } from "../config";

let current; // only one voice at a time

// Plays a stored verse in Sanskrit, Hindi or English.
function ListenButton({ id, language, label }) {
  const [state, setState] = useState("idle");
  const audio = useRef(null);

  useEffect(() => () => audio.current?.pause(), []);

  const toggle = () => {
    if (state === "loading" || state === "playing") {
      audio.current?.pause();
      return setState("idle");
    }
    current?.pause();
    const player = new Audio(`${API_URL}/api/ai/listen/${id}/${language}`);
    audio.current = current = player;
    player.onplaying = () => {
      window.dispatchEvent(new Event("gm-voice-on"));
      setState("playing");
    };
    const finish = () => {
      window.dispatchEvent(new Event("gm-voice-off"));
      setState((s) => (s === "error" ? s : "idle"));
    };
    player.onpause = player.onended = finish;
    player.onerror = () => setState("error");
    setState("loading");
    player.play().catch((e) => e.name !== "AbortError" && setState("error"));
  };

  const Icon = state === "loading" ? LoaderCircle : state === "playing" ? Square : Volume2;

  return (
    <button type="button" className={`tool ${state}`} onClick={toggle}>
      <Icon className="ic" />
      {state === "error" ? "Try again" : label}
    </button>
  );
}

export default ListenButton;
