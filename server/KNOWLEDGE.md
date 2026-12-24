# Knowledge base and AI features

## What feeds Mitra

| Source | File | Built by |
|---|---|---|
| Verses (Sanskrit, Hindi, English) | MongoDB `shlokas` | the `seedChapter*.js` scripts |
| Meaning index of the verses | `data/verse-index.json` | `node scripts/buildIndex.js` |
| Pages of a printed Gita | `data/book-pages.json` | `node scripts/buildKnowledge.js <page-images> [first-last]` |
| Meaning index of those pages | `data/passage-index.json` | `node scripts/applyKnowledge.js` |

Everything in `data/` is generated and ignored by git. A deployed server needs these files copied over or rebuilt.

## Adding a book (another commentary, another language)

1. Save each page as a PNG named `001.png`, `002.png`, and so on.
2. `node scripts/buildKnowledge.js <that folder>`. It is safe to stop and rerun.
3. `node scripts/applyKnowledge.js`. It fills chapters that have no verses at all, then indexes the pages.

One book at a time: a second book with the same page names is skipped. To hold several, give
`data/book-pages.json` a book name in each key.

## Extending a chapter

- Missing chapter: `applyKnowledge.js` adds it only when every verse was found.
- Meanings: add them with a `seedChapterN.js` script, as for chapter 2.
- After any change to verse text, delete `data/verse-index.json` and run `buildIndex.js` again.

The Gita itself has 18 chapters. To go beyond it, add each new text as its own collection or book
rather than as a chapter 19.

## How Mitra works (`lib/agent.js`)

The model picks from four read-only tools (search verses, read verses, search the book, list
chapters), for at most five rounds, then answers. It cannot change data, open web pages or run
anything. To give it a new ability, add one entry to `TOOLS` and one branch to `run`.

## Before publishing

- Verse text read from page images can contain mistakes. Proofread it against the book.
- A printed translation belongs to its publisher. Get permission before publishing it.
- Check that you have the right to use the background music.
- On Gemini's free tier, Google may use what you send to improve its products, and daily limits apply.
