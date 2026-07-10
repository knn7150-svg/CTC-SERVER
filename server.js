import multer from "multer";
import OpenAI from "openai";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { analyze } from "./cp-engine.js";

dotenv.config();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024
  }
});

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    app: "CTC Server",
    version: "1.0.0",
    status: "running",
    message: "CTC Server is alive."
  });
});

app.get("/health", (req, res) => {
  res.json({
    ok: true,
    status: "healthy",
    time: new Date().toISOString()
  });
});

app.get("/ctc", (req, res) => {
  const result = analyze({
    pair: "GBPJPY",
    trend: "down",
    rsi: 42,
    nearResistance: true,
    nearSupport: false,
    maState: "aligned"
  });

  res.json(result);
});

app.post("/analyze", (req, res) => {
  const result = analyze(req.body);
  res.json(result);
});

app.listen(PORT, () => {
  console.log(`CTC Server running on port ${PORT}`);
});
