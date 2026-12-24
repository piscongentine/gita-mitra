// Adds any verses the database is missing from the book, then embeds the book's pages.
//   node scripts/applyKnowledge.js
const fs = require("fs");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });
const mongoose = require("mongoose");
const Shloka = require("../models/Shloka");
const Chapter = require("../models/Chapter");
const { embed } = require("../lib/verseSearch");
const { PAGES, VECTORS } = require("../lib/knowledge");

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const pages = JSON.parse(fs.readFileSync(PAGES, "utf8"));
  const found = new Map();
  // A shloka ends at its first double danda; anything after it is the translation running on.
  const tidy = (text) => {
    const lines = String(text || "").trim().split("\n");
    const end = lines.findIndex((line) => /॥\s*$/.test(line));
    return lines.slice(0, end < 0 ? lines.length : end + 1).join("\n").trim();
  };
  // data/book-fixes.json (optional) holds hand-checked verses that win over the pages.
  const FIXES = path.join(path.dirname(PAGES), "book-fixes.json");
  const fixes = fs.existsSync(FIXES) ? JSON.parse(fs.readFileSync(FIXES, "utf8")) : [];
  for (const name of Object.keys(pages).sort()) {
    for (const v of pages[name].verses) {
      const key = `${Number(v.chapter)}.${Number(v.verse)}`;
      const sanskrit = tidy(v.sanskrit);
      if (!sanskrit) continue;
      const old = found.get(key);
      // Keep the first reading. A later, longer one replaces it only if it is the same verse.
      if (!old) found.set(key, sanskrit);
      else if (old.slice(0, 12) !== sanskrit.slice(0, 12)) console.log(`Check ${key}: two different readings (${name})`);
      else if (sanskrit.length > old.length) found.set(key, sanskrit);
    }
  }
  for (const v of fixes) found.set(`${v.chapter}.${v.verse}`, tidy(v.sanskrit));

  // Only chapters that have no verses at all are filled, so existing text is never changed.
  for (const chapter of await Chapter.find().sort({ chapterNumber: 1 }).lean()) {
    const n = chapter.chapterNumber;
    if (await Shloka.countDocuments({ chapterNumber: n })) continue;
    const verses = Array.from({ length: chapter.totalVerses }, (_, i) => ({
      chapterNumber: n,
      verseNumber: i + 1,
      sanskrit: found.has(`${n}.${i + 1}`) ? found.get(`${n}.${i + 1}`) : undefined,
    }));
    const missing = verses.filter((v) => !v.sanskrit).map((v) => v.verseNumber);
    if (missing.length) console.log(`Chapter ${n}: not added, missing verses ${missing.join(", ")}`);
    else {
      await Shloka.insertMany(verses);
      console.log(`Chapter ${n}: added ${verses.length} verses`);
    }
  }
  await mongoose.disconnect();

  const vectors = fs.existsSync(VECTORS) ? JSON.parse(fs.readFileSync(VECTORS, "utf8")) : {};
  const todo = Object.keys(pages).filter((name) => !vectors[name] && pages[name].text.trim().length > 80);
  for (let i = 0; i < todo.length; ) {
    const batch = todo.slice(i, i + 20);
    try {
      const out = await embed(batch.map((name) => pages[name].text.slice(0, 6000)), "RETRIEVAL_DOCUMENT");
      batch.forEach((name, j) => (vectors[name] = out[j].map((x) => Number(x.toFixed(5)))));
      fs.writeFileSync(VECTORS, JSON.stringify(vectors));
      i += 20;
      await wait(13_000);
    } catch (error) {
      console.log("Waiting:", error.message.slice(0, 160));
      if (/per ?day/i.test(error.message)) break;
      await wait(30_000);
    }
  }
  console.log(`Passages indexed: ${Object.keys(vectors).length}`);
})();
