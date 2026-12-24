import { useRef, useState } from "react";
import { LoaderCircle, Mic, Square } from "lucide-react";
import { startRecording, transcribe } from "../lib/record";
import { similarity } from "../lib/compare";

// Recite the verse aloud and see how closely it matched.
function Recite({ verse }) {
  const [state, setState] = useState("idle");
  const [result, setResult] = useState(null);
  const recording = useRef(null);

  const toggle = async () => {
    if (state === "recording") return recording.current.stop();
    if (state !== "idle") return;
    setResult(null);
    try {
      recording.current = await startRecording();
      setState("recording");
      const blob = await recording.current.done;
      setState("checking");
      const heard = await transcribe(blob, "recite");
      setResult({ heard, score: Math.round(similarity(verse, heard) * 100) });
    } catch (error) {
      setResult({ error: error.name === "NotAllowedError" ? "Please allow the microphone." : error.message });
    }
    setState("idle");
  };

  const Icon = state === "recording" ? Square : state === "checking" ? LoaderCircle : Mic;

  return (
    <div className="recite">
      <button type="button" className={`tool ${state}`} onClick={toggle}>
        <Icon className="ic" />
        {state === "recording" ? "Stop" : state === "checking" ? "Checking…" : "Recite"}
      </button>
      {result && (
        <p className="recite-result" role="status">
          {result.error || (
            <>
              <strong>{result.score}% match</strong> (approximate)
              <span lang="sa">{result.heard}</span>
            </>
          )}
        </p>
      )}
    </div>
  );
}

export default Recite;
