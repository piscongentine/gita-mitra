const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const chapterRoutes = require("./routes/chapterRoutes");
const shlokaRoutes = require("./routes/shlokaRoutes");
const chatRoutes = require("./routes/chatRoutes");

const app = express();

// Behind Render's proxy, so rate limits see each visitor's own address.
app.set("trust proxy", 1);

app.use(cors());

// Recordings are larger than other requests, so the AI routes read their own body.
app.use("/api/ai", require("./routes/aiRoutes"));

app.use(express.json());

connectDB();

app.use("/api/auth", authRoutes);

app.use("/api/chapters", chapterRoutes);

app.use("/api/shlokas", shlokaRoutes);

app.use("/api/chat", chatRoutes);

app.get("/", (req, res) => {
  res.json({
    message: "GitaMitra API is running 🚀",
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});