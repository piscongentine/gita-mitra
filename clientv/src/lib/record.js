// Records from the microphone and asks the server to write down what was said.
import { API_URL } from "../config";

export async function startRecording() {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  let recorder;
  try {
    recorder = new MediaRecorder(stream);
  } catch (error) {
    stream.getTracks().forEach((track) => track.stop());
    throw error;
  }
  const chunks = [];
  recorder.ondataavailable = (e) => chunks.push(e.data);
  const done = new Promise((resolve) => {
    recorder.onstop = () => {
      stream.getTracks().forEach((track) => track.stop());
      window.dispatchEvent(new Event("gm-mic-off"));
      resolve(new Blob(chunks, { type: recorder.mimeType }));
    };
  });
  // Lets the background music pause while the microphone is open.
  window.dispatchEvent(new Event("gm-mic-on"));
  recorder.start();
  // Stops by itself, so a forgotten recording stays small.
  const timer = setTimeout(() => recorder.state === "recording" && recorder.stop(), 45_000);

  return {
    done,
    stop: () => {
      clearTimeout(timer);
      if (recorder.state === "recording") recorder.stop();
    },
  };
}

export async function transcribe(blob, purpose) {
  const audio = await new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(",")[1]);
    reader.readAsDataURL(blob);
  });
  const response = await fetch(`${API_URL}/api/ai/transcribe`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ audio, mimeType: blob.type.split(";")[0], purpose }),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.text;
}
