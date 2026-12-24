// Finds verses by meaning, using an embedding index built by scripts/buildIndex.js.
const fs = require("fs");
const path = require("path");
const { gemini } = require("./gemini");
const Shloka = require("../models/Shloka");

const EMBED_MODEL = "gemini-embedding-001";
const DIMENSIONS = 768;
const INDEX_FILE = path.join(__dirname, "..", "data", "verse-index.json");

const refOf = (s) => `${s.chapterNumber}.${s.verseNumber}`;
const textFor = (s) => [s.englishMeaning, s.hindiMeaning, s.explanation].filter(Boolean).join("\n");

const normalise = (v) => {
  const length = Math.hypot(...v) || 1;
  return v.map((x) => x / length);
};
const dot = (a, b) => a.reduce((sum, x, i) => sum + x * b[i], 0);

let index;
let loadedAt = 0;
function loadIndex() {
  if (!fs.existsSync(INDEX_FILE)) return null;
  const changed = fs.statSync(INDEX_FILE).mtimeMs;
  if (changed !== loadedAt) {
    index = JSON.parse(fs.readFileSync(INDEX_FILE, "utf8"));
    loadedAt = changed;
  }
  return index;
}

async function embed(texts, taskType) {
  const data = await gemini(EMBED_MODEL, "batchEmbedContents", {
    requests: texts.map((text) => ({
      model: `models/${EMBED_MODEL}`,
      content: { parts: [{ text }] },
      taskType,
      outputDimensionality: DIMENSIONS,
    })),
  });
  return data.embeddings.map((e) => normalise(e.values));
}

const rank = (vector, limit, skip = new Set()) =>
  Object.entries(loadIndex().vectors)
    .filter(([ref]) => !skip.has(ref))
    .map(([ref, v]) => ({ ref, score: dot(vector, v) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

async function versesFor(hits) {
  const found = await Shloka.find({
    $or: hits.map(({ ref }) => {
      const [chapterNumber, verseNumber] = ref.split(".").map(Number);
      return { chapterNumber, verseNumber };
    }),
  }).lean();
  const byRef = new Map(found.map((s) => [refOf(s), s]));
  return hits
    .filter((hit) => byRef.has(hit.ref))
    .map((hit) => ({ ...byRef.get(hit.ref), ref: hit.ref, score: Number(hit.score.toFixed(3)) }));
}

// Used when the index has not been built or the embedding call fails.
async function keywordSearch(query, limit) {
  const words = query.toLowerCase().match(/[\p{L}\p{M}]{4,}/gu) || [];
  if (!words.length) return [];
  const all = await Shloka.find().lean();
  return all
    .map((s) => {
      const text = textFor(s).toLowerCase();
      return { ...s, ref: refOf(s), score: words.filter((w) => text.includes(w)).length / words.length };
    })
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

async function search(query, limit = 5) {
  if (!loadIndex()) return { mode: "keyword", verses: await keywordSearch(query, limit) };
  try {
    const [vector] = await embed([query], "RETRIEVAL_QUERY");
    return { mode: "meaning", verses: await versesFor(rank(vector, limit)) };
  } catch (error) {
    console.error("Search Error:", error.message);
    return { mode: "keyword", verses: await keywordSearch(query, limit) };
  }
}

// Neighbours of one or more verses. Needs no API call.
async function similar(refs, limit = 4) {
  const data = loadIndex();
  const known = refs.filter((ref) => data?.vectors[ref]);
  if (!known.length) return [];
  const average = normalise(
    data.vectors[known[0]].map((_, i) => known.reduce((sum, ref) => sum + data.vectors[ref][i], 0))
  );
  return versesFor(rank(average, limit, new Set(known)));
}

module.exports = { search, similar, embed, textFor, refOf, INDEX_FILE, EMBED_MODEL };
