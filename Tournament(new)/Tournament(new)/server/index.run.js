// Lightweight runnable server for local testing
// This file avoids optional dependencies (MongoDB, Gemini) so you can start the app
// without configuring environment variables or having other modules present.

import express from "express";
import cors from "cors";

const app = express();
const PORT = process.env.PORT || 7000;

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "✅ Dev server running" });
});

app.get("/ping", (req, res) => {
  res.send("pong");
});

// Simple health endpoint that mimics basic behavior
app.get("/health", (req, res) => {
  res.json({ status: "ok", uptime: process.uptime() });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 Dev server listening on http://localhost:${PORT}`);
  console.log("Try: GET /, GET /ping, GET /health");
});
