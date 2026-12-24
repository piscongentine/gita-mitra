// Per-address limit for one route, so one visitor cannot use up the API quota.
module.exports = (max, windowMs = 60_000) => {
  const hits = new Map();
  return (req, res, next) => {
    const now = Date.now();
    const recent = (hits.get(req.ip) || []).filter((t) => now - t < windowMs);
    recent.push(now);
    hits.set(req.ip, recent);
    if (recent.length > max) return res.status(429).json({ message: "Too many requests. Please wait a minute." });
    next();
  };
};
