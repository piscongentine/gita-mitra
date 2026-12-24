// Embeds every verse once. Safe to run again: it only embeds verses that are missing.
//   node scripts/buildIndex.js
const fs = require("fs");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });
const mongoose = require("mongoose");
const Shloka = require("../models/Shloka");
const { embed, textFor, refOf, INDEX_FILE, EMBED_MODEL } = require("../lib/verseSearch");

const BATCH = 20;
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const verses = await Shloka.find().sort({ chapterNumber: 1, verseNumber: 1 }).lean();
  const index = fs.existsSync(INDEX_FILE)
    ? JSON.parse(fs.readFileSync(INDEX_FILE, "utf8"))
    : { model: EMBED_MODEL, vectors: {} };
  const todo = verses.filter((v) => !index.vectors[refOf(v)]);
  fs.mkdirSync(path.dirname(INDEX_FILE), { recursive: true });

  for (let i = 0; i < todo.length; ) {
    const batch = todo.slice(i, i + BATCH);
    try {
      const vectors = await embed(batch.map(textFor), "RETRIEVAL_DOCUMENT");
      batch.forEach((v, j) => (index.vectors[refOf(v)] = vectors[j].map((x) => Number(x.toFixed(5)))));
      fs.writeFileSync(INDEX_FILE, JSON.stringify(index));
      i += BATCH;
      console.log(`${Object.keys(index.vectors).length}/${verses.length}`);
      await wait(13_000); // stays under 100 verses a minute on the free tier
    } catch (error) {
      console.log("Waiting:", error.message.slice(0, 200));
      if (/per day|PerDay/i.test(error.message)) break;
      await wait(30_000);
    }
  }
  await mongoose.disconnect();
})();
