// Small helper around the Gemini REST API.
const net = require("net");

// Google publishes many addresses; on slow networks the default 500 ms per address is too short.
net.setDefaultAutoSelectFamilyAttemptTimeout?.(5000);

async function gemini(model, method, body, timeout = 30_000) {
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:${method}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(timeout),
    }
  );
  const data = await response.json();
  if (!response.ok) {
    const error = new Error(`Gemini ${response.status}: ${data.error?.message}`);
    error.status = response.status;
    throw error;
  }
  return data;
}

// Try each model in turn when one is busy, slow or out of quota.
async function firstWorking(models, method, body, timeout) {
  let failure;
  for (const model of models) {
    try {
      return await gemini(model, method, body, timeout);
    } catch (error) {
      failure = error;
      if (error.status && ![404, 429, 500, 503].includes(error.status)) throw error;
    }
  }
  throw failure;
}

const textOf = (data) =>
  (data.candidates?.[0]?.content?.parts || [])
    .filter((part) => !part.thought)
    .map((part) => part.text || "")
    .join("")
    .trim();

module.exports = { gemini, firstWorking, textOf };
