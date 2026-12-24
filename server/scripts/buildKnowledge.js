// Reads page images of the Gita book into Unicode text and verses (the PDF uses a legacy font).
//   node scripts/buildKnowledge.js <folder of 001.png, 002.png ...> [first-last]
// Safe to run again: finished pages are skipped.
const fs = require("fs");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });
const { firstWorking, textOf } = require("../lib/gemini");

const MODELS = ["gemini-3.6-flash", "gemini-3.5-flash-lite", "gemini-3.5-flash"];
const OUT = path.join(__dirname, "..", "data", "book-pages.json");
const PROMPT = `These are consecutive pages of a printed Bhagavad Gita in Sanskrit with a Hindi translation.
Copy exactly what is printed. Do not correct, translate or add anything.
Return JSON: {"pages":[{"file":"<name given before the image>","text":"all body text of the page in Unicode Devanagari","verses":[{"chapter":2,"verse":19,"sanskrit":"the shloka lines, separated by \\n, without the verse number"}]}]}
List under "verses" only Sanskrit shlokas whose ending number is printed on that page. Include speaker lines such as "श्रीभगवानुवाच" in the sanskrit when printed directly above the verse. If a shloka starts on the previous page, join both parts.`;

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

(async () => {
  const folder = process.argv[2];
  const done = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, "utf8")) : {};
  const todo = fs.readdirSync(folder).filter((f) => f.endsWith(".png") && !done[f]).sort();
  // Optional "first-last": read these pages before the others.
  const [first, last] = (process.argv[3] || "").split("-").map(Number);
  const urgent = (f) => (Number(f.slice(0, 3)) >= first && Number(f.slice(0, 3)) <= last ? 0 : 1);
  todo.sort((a, b) => urgent(a) - urgent(b));
  fs.mkdirSync(path.dirname(OUT), { recursive: true });

  let failures = 0;
  for (let i = 0; i < todo.length && failures < 8; ) {
    const batch = todo.slice(i, i + 4);
    const parts = batch.flatMap((file) => [
      { text: `File ${file}:` },
      { inlineData: { mimeType: "image/png", data: fs.readFileSync(path.join(folder, file)).toString("base64") } },
    ]);
    try {
      const data = await firstWorking(
        MODELS,
        "generateContent",
        {
          contents: [{ parts: [...parts, { text: PROMPT }] }],
          generationConfig: { responseMimeType: "application/json", temperature: 0 },
        },
        150_000
      );
      const answer = JSON.parse(textOf(data));
      for (const page of Array.isArray(answer) ? answer.flatMap((x) => x.pages || x) : answer.pages) {
        const file = batch.find((f) => String(page.file).includes(f.slice(0, 3)));
        if (file) done[file] = { text: page.text || "", verses: page.verses || [] };
      }
      fs.writeFileSync(OUT, JSON.stringify(done));
      i += 4;
      failures = 0;
      console.log(`${Object.keys(done).length} pages`);
      await wait(4000);
    } catch (error) {
      failures += 1;
      console.log("Retrying:", error.message.slice(0, 160));
      await wait(20_000);
    }
  }
})();
