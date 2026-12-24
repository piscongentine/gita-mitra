import { useEffect, useRef, useState } from "react";
import { Music2, VolumeX } from "lucide-react";
import "./Music.css";

const KEY = "gitaMusic";
const VOLUME = 0.22;

// Soft background music. Browsers only allow sound after the visitor has clicked or typed.
function Music() {
  const audio = useRef(null);
  const [wanted, setWanted] = useState(() => localStorage.getItem(KEY) !== "off");
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const player = audio.current;
    player.volume = VOLUME;
    if (!wanted) {
      player.pause();
      return;
    }
    const start = () => player.play().catch(() => {});
    const hidden = () => (document.hidden ? player.pause() : start());
    // Quieten for a spoken verse, stop while the microphone is open.
    const duck = () => (player.volume = 0.05);
    const unduck = () => (player.volume = VOLUME);
    const events = [
      ["pointerdown", start],
      ["keydown", start],
      ["gm-voice-on", duck],
      ["gm-voice-off", unduck],
      ["gm-mic-on", () => player.pause()],
      ["gm-mic-off", start],
    ];
    events.forEach(([name, run]) => window.addEventListener(name, run));
    document.addEventListener("visibilitychange", hidden);
    start();
    return () => {
      events.forEach(([name, run]) => window.removeEventListener(name, run));
      document.removeEventListener("visibilitychange", hidden);
    };
  }, [wanted]);

  const toggle = () => {
    const next = !playing;
    localStorage.setItem(KEY, next ? "on" : "off");
    setWanted(next);
    if (next) audio.current.play().catch(() => {});
    else audio.current.pause();
  };

  return (
    <>
      <audio
        ref={audio}
        src="/audio/vishwaroopa.mp3"
        loop
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      <button
        type="button"
        className={`music-toggle${playing ? " on" : ""}`}
        onPointerDown={(e) => e.stopPropagation()}
        onKeyDown={(e) => e.stopPropagation()}
        onClick={toggle}
        aria-pressed={playing}
        aria-label={playing ? "Turn music off" : "Turn music on"}
        title={playing ? "Turn music off" : "Turn music on"}
      >
        {playing ? <Music2 className="ic" /> : <VolumeX className="ic" />}
      </button>
    </>
  );
}

export default Music;
