// Round trip: the server reads a verse aloud, transcribes its own audio, and we compare.
//   node scripts/testVoice.mjs
import { similarity } from "../../clientv/src/lib/compare.js";

const API = "http://localhost:5000/api";
const plain = (t) => t.toLowerCase().replace(/[^a-z]/g, "");
const cases = [["3", 19, "sanskrit"], ["4", 7, "sanskrit"], ["11", 32, "sanskrit"], ["18", 66, "sanskrit"], ["3", 19, "hindi"], ["3", 19, "english"]];

for (const [chapter, verse, language] of cases) {
  const verses = await (await fetch(`${API}/shlokas/chapter/${chapter}`)).json();
  const v = verses.find((x) => x.verseNumber === verse);
  const field = { sanskrit: "sanskrit", hindi: "hindiMeaning", english: "englishMeaning" }[language];
  let started = Date.now();
  const spoken = await fetch(`${API}/ai/listen/${v._id}/${language}`);
  if (!spoken.ok) { console.log(chapter, verse, language, "listen failed", spoken.status); continue; }
  const audio = Buffer.from(await spoken.arrayBuffer()).toString("base64");
  const speakSeconds = ((Date.now() - started) / 1000).toFixed(1);
  started = Date.now();
  const heard = await (await fetch(`${API}/ai/transcribe`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ audio, mimeType: "audio/wav", purpose: language === "sanskrit" ? "recite" : "question" }) })).json();
  if (!heard.text) { console.log(chapter, verse, language, "transcribe failed", heard.message); continue; }
  const [a, b] = language === "english" ? [plain(v[field]), plain(heard.text)] : [v[field], heard.text];
  const score = language === "english" ? (a === b ? 1 : similarity(a.replace(/[a-z]/g, (c) => String.fromCharCode(0x0905 + c.charCodeAt(0) - 97)), b.replace(/[a-z]/g, (c) => String.fromCharCode(0x0905 + c.charCodeAt(0) - 97)))) : similarity(a, b);
  console.log(`${chapter}.${verse} ${language}: ${(score * 100).toFixed(1)}% | speak ${speakSeconds}s | transcribe ${((Date.now() - started) / 1000).toFixed(1)}s`);
}
