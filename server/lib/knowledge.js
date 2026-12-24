// Passages from the book, searched by meaning (or by words until they are embedded).
const fs = require("fs");
const path = require("path");
const { embed } = require("./verseSearch");

const PAGES = path.join(__dirname, "..", "data", "book-pages.json");
const VECTORS = path.join(__dirname, "..", "data", "passage-index.json");

const read = (file) => (fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : {});

async function searchBook(query, limit = 3) {
  const pages = read(PAGES);
  const vectors = read(VECTORS);
  const names = Object.keys(vectors);
  let hits = [];
  if (names.length) {
    const [q] = await embed([query], "RETRIEVAL_QUERY");
    hits = names.map((name) => ({ name, score: vectors[name].reduce((s, x, i) => s + x * q[i], 0) }));
  } else {
    const words = query.match(/[\p{L}\p{M}]{3,}/gu) || [];
    hits = Object.keys(pages)
      .map((name) => ({ name, score: words.filter((w) => pages[name].text.includes(w)).length }))
      .filter((h) => h.score > 0);
  }
  return hits
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .filter((h) => pages[h.name])
    .map((h) => ({ page: Number(h.name.slice(0, 3)), text: pages[h.name].text.slice(0, 1800) }));
}

module.exports = { searchBook, PAGES, VECTORS };
