// Second opinion: re-read a chapter's pages with a different model and report verses that differ.
//   node scripts/checkChapter.mjs <page folder> <chapter> <first page> <last page>
import fs from "fs";
import { createRequire } from "module";
import { similarity } from "../../clientv/src/lib/compare.js";
const require = createRequire(import.meta.url);
require("dotenv").config({ quiet: true });
const { firstWorking, textOf } = require("../lib/gemini");

const [dir, chapter, first, last] = process.argv.slice(2);
const stored = await (await fetch(`http://localhost:5000/api/shlokas/chapter/${chapter}`)).json();
const read = new Map();
const letters = (t) => String(t).split("\n").filter((l) => !/उवाच/.test(l)).join("").replace(/[\s।॥\-०-९0-9]/g, "");
for (let p = Number(first); p <= Number(last); p += 4) {
  const names = [];
  for (let i = p; i < p + 4 && i <= Number(last); i++) names.push(String(i).padStart(3, "0") + ".png");
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const data = await firstWorking(["gemini-3.5-flash-lite"], "generateContent", {
        contents: [{ parts: [...names.map((f) => ({ inlineData: { mimeType: "image/png", data: fs.readFileSync(`${dir}/${f}`).toString("base64") } })), { text: `Copy every Sanskrit shloka of chapter ${chapter} on these printed pages, letter for letter. Skip the Hindi translation. Return JSON [{"verse":number,"sanskrit":"..."}].` }] }],
        generationConfig: { responseMimeType: "application/json", temperature: 0 },
      }, 120000);
      const answer = JSON.parse(textOf(data));
      for (const v of Array.isArray(answer) ? answer : answer.verses) if (!read.has(Number(v.verse)) || v.sanskrit.length > read.get(Number(v.verse)).length) read.set(Number(v.verse), v.sanskrit);
      break;
    } catch (error) {
      console.log("retrying", names[0], error.message.slice(0, 80));
    }
  }
}
let same = 0, total = 0;
const differ = [];
for (const v of stored) {
  if (!read.has(v.verseNumber)) continue;
  total++;
  const s = similarity(letters(v.sanskrit), letters(read.get(v.verseNumber)));
  if (s > 0.995) same++;
  else differ.push({ verse: v.verseNumber, match: Math.round(s * 1000) / 10, stored: v.sanskrit, second: read.get(v.verseNumber) });
}
console.log(`${total} of ${stored.length} verses re-read: ${same} identical, ${differ.length} differ`);
differ.sort((a, b) => a.match - b.match);
fs.writeFileSync("data/check-differences.json", JSON.stringify(differ, null, 2));
for (const d of differ) console.log(`\n${chapter}.${d.verse} ${d.match}%\n A: ${d.stored.replace(/\n/g, " / ")}\n B: ${d.second.replace(/\n/g, " / ")}`);
