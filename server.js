import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

import { analyze } from "./cp-engine.js";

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
