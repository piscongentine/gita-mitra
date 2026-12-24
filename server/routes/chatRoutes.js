const express = require("express");

const { askMitra } = require("../lib/agent");

const router = express.Router();

const MAX_MESSAGES = 20;
const MAX_LENGTH = 4000;

// Simple per-address limit, so one visitor cannot use up the API quota.
const hits = new Map();
const tooMany = (ip) => {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 60_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 10;
};

const isValid = (messages) =>
  Array.isArray(messages) &&
  messages.length > 0 &&
  messages.length <= MAX_MESSAGES &&
  messages.every(
    (m) =>
      m &&
      (m.role === "user" || m.role === "model") &&
      typeof m.text === "string" &&
      m.text.trim() &&
      m.text.length <= MAX_LENGTH
  ) &&
  messages[messages.length - 1].role === "user";

router.post("/", async (req, res) => {
  const { messages } = req.body || {};

  if (!isValid(messages)) {
    return res.status(400).json({ message: "Please send a valid message" });
  }

  if (tooMany(req.ip)) {
    return res
      .status(429)
      .json({ message: "Too many messages. Please wait a minute." });
  }

  if (!process.env.GEMINI_API_KEY) {
    return res.status(503).json({
      message: "The chatbot is not set up yet: GEMINI_API_KEY is missing.",
    });
  }

  try {
    res.json(await askMitra(messages));
  } catch (error) {
    console.error("Chat Error:", error.message);
    res.status(502).json({ message: "Mitra could not answer. Please try again." });
  }
});

module.exports = router;
