// Fills an empty database with all chapters and verses. Does nothing if they are already there; otherwise it reloads all verses.
//   npm run seed              (add -- --force to load them again)
const path = require("path");
const { execFileSync } = require("child_process");
require("dotenv").config({ path: path.join(__dirname, "..", ".env"), quiet: true });
const mongoose = require("mongoose");
const Shloka = require("../models/Shloka");
const Chapter = require("../models/Chapter");

const VERSES = 701;
// seedShlokas holds verses 1.1-1.3, so it runs before seedChapter1.
const SCRIPTS = ["seedChapters", "seedShlokas", ...Array.from({ length: 18 }, (_, i) => `seedChapter${i + 1}`), "seedChapter18Part2"];

async function count() {
  await mongoose.connect(process.env.MONGO_URI);
  const found = { verses: await Shloka.countDocuments(), chapters: await Chapter.countDocuments() };
  await mongoose.disconnect();
  return found;
}

(async () => {
  const before = await count();
  if (before.verses >= VERSES && before.chapters >= 18 && !process.argv.includes("--force")) {
    return console.log(`Database already has ${before.verses} verses. Nothing to do.`);
  }
  // Some scripts only work on an empty chapter, so start clean. Accounts are not touched.
  await mongoose.connect(process.env.MONGO_URI);
  await Shloka.deleteMany({});
  await mongoose.disconnect();
  for (const name of SCRIPTS) {
    execFileSync(process.execPath, [`${name}.js`], { cwd: path.join(__dirname, ".."), stdio: "inherit", timeout: 120_000 });
  }
  const after = await count();
  console.log(`Seeded ${after.chapters} chapters and ${after.verses} verses.`);
  if (after.verses < VERSES || after.chapters < 18) process.exit(1);
})().catch((error) => {
  console.error("Seeding failed:", error.message);
  process.exit(1);
});
