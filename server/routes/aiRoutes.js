const express = require("express");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const mongoose = require("mongoose");
const Shloka = require("../models/Shloka");
const { search, similar } = require("../lib/verseSearch");
const { firstWorking, textOf } = require("../lib/gemini");
const limit = require("../lib/limit");

const router = express.Router();

const TTS_MODELS = ["gemini-3.8-flash-tts", "gemini-3.8-flash-lite-tts", "gemini-3.1-flash-tts-preview"];
const STT_MODELS = ["gemini-3.5-transcribe", "gemini-3.5-flash-lite", "gemini-3.6-flash"];
const AUDIO_DIR = path.join(__dirname, "..", ".cache", "audio");
const REF = /^\d{1,2}\.\d{1,3}$/;

// Meaning search, also used for "how do you feel today".
router.get("/search", limit(30), async (req, res) => {
  const query = String(req.query.q || "").trim();
  if (!query || query.length > 300) return res.status(400).json({ message: "Please type a short question" });
  res.json(await search(query, 6));
});

// Verses close to the ones given (related verses, and suggestions from bookmarks).
router.get("/similar", limit(60), async (req, res) => {
  const refs = String(req.query.refs || "").split(",").filter((r) => REF.test(r)).slice(0, 50);
  res.json({ verses: refs.length ? await similar(refs, 4) : [] });
});

// Raw 16-bit speech needs a header before a browser can play it.
function toWav(part) {
  const data = Buffer.from(part.data, "base64");
  if (part.mimeType.startsWith("audio/wav")) return data;
  const rate = Number(/rate=(\d+)/.exec(part.mimeType)?.[1] || 24000);
  const header = Buffer.alloc(44);
  header.write("RIFF", 0);
  header.writeUInt32LE(36 + data.length, 4);
  header.write("WAVEfmt ", 8);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(rate, 24);
  header.writeUInt32LE(rate * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write("data", 36);
  header.writeUInt32LE(data.length, 40);
  return Buffer.concat([header, data]);
}

async function speech(text) {
  const file = path.join(AUDIO_DIR, crypto.createHash("sha1").update(text).digest("hex") + ".wav");
  if (fs.existsSync(file)) return file;
  const data = await firstWorking(
    TTS_MODELS,
    "generateContent",
    {
      contents: [{ parts: [{ text }] }],
      generationConfig: {
        responseModalities: ["AUDIO"],
        speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: "Charon" } } },
      },
    },
    60_000
  );
  const part = data.candidates?.[0]?.content?.parts?.find((p) => p.inlineData)?.inlineData;
  if (!part) throw new Error("No audio returned");
  fs.mkdirSync(AUDIO_DIR, { recursive: true });
  fs.writeFileSync(file, toWav(part));
  return file;
}

const SPOKEN = { sanskrit: "sanskrit", hindi: "hindiMeaning", english: "englishMeaning" };

// Reads out one verse. Only stored verse text is spoken, so it cannot be used for anything else.
// iPhones fetch audio in several pieces, so this limit is higher than the others.
router.get("/listen/:id/:language", limit(80), async (req, res) => {
  const field = SPOKEN[req.params.language];
  if (!field || !mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Unknown verse" });
  try {
    const verse = await Shloka.findById(req.params.id).lean();
    const text = verse?.[field]?.replace(/[।॥|]+\s*[\d०-९-]*\s*[।॥|]*/g, "। ").trim();
    if (!text) return res.status(404).json({ message: "Nothing to read for this verse" });
    res.sendFile(await speech(text), { dotfiles: "allow" });
  } catch (error) {
    console.error("Listen Error:", error.message);
    res.status(502).json({ message: "Audio is not available right now" });
  }
});

// Speech to text, for voice questions and recitation practice.
async function transcribe(audio, mimeType, hint) {
  const data = await firstWorking(STT_MODELS, "generateContent", {
    contents: [{ role: "user", parts: [{ inlineData: { mimeType, data: audio } }, { text: hint }] }],
  });
  return textOf(data);
}

router.post("/transcribe", limit(12), express.json({ limit: "6mb" }), async (req, res) => {
  const { audio, mimeType, purpose } = req.body || {};
  if (typeof audio !== "string" || !/^audio\/[\w.+-]+/.test(mimeType || "")) {
    return res.status(400).json({ message: "No recording received" });
  }
  const hint =
    purpose === "recite"
      ? "This is someone reciting a Sanskrit verse. Write exactly the words you hear, in Devanagari. Do not correct or complete them. Reply with the words only."
      : "Write down exactly what is said, in the language and script of the speaker. Reply with the words only.";
  try {
    res.json({ text: await transcribe(audio, mimeType.split(";")[0], hint) });
  } catch (error) {
    console.error("Transcribe Error:", error.message);
    res.status(502).json({ message: "Could not understand the recording" });
  }
});

module.exports = router;
