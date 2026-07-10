import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import multer from "multer";
import OpenAI from "openai";
import { analyze } from "./cp-engine.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024
  }
});

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    app: "CTC Server",
    version: "1.1.0",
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
app.post("/vision", upload.single("image"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        error: "画像が選択されていない"
      });
    }

    if (!req.file.mimetype.startsWith("image/")) {
      return res.status(400).json({
        error: "画像ファイルを選択してくれ相棒"
      });
    }

    const base64Image = req.file.buffer.toString("base64");

    const imageDataUrl =
      `data:${req.file.mimetype};base64,${base64Image}`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      response_format: {
        type: "json_object"
      },
      messages: [
        {
          role: "system",
          content: `
あなたはCTC Visionです。
TradingViewなどのチャート画像を分析してください。

必ずJSONだけを返してください。

返却形式:
{
  "pair": "USDJPY",
  "trend": "up",
  "rsi": 50,
  "nearSupport": false,
  "nearResistance": false,
  "maState": "mixed",
  "visionSummary": "画像から確認できた状況",
  "warnings": ["注意点"]
}

ルール:
- trendは up / down / neutral のどれか
- maStateは aligned / mixed のどちらか
- RSIが読み取れない場合は null
- 通貨ペアが不明なら UNKNOWN
- 推測が強い項目はwarningsに記載
- 画像に見える情報だけを根拠にする
`
        },
        {
          role: "user",
          content: [
            {
              type: "text",
              text: "このチャートをCTC用に分析して"
            },
            {
              type: "image_url",
              image_url: {
                url: imageDataUrl,
                detail: "high"
              }
            }
          ]
        }
      ],
      temperature: 0.2
    });
    const text = completion.choices[0]?.message?.content;

    if (!text) {
      throw new Error("Vision解析結果が空だった");
    }

    const visionData = JSON.parse(text);
    const result = analyze(visionData);

    res.json({
      ...result,
      vision: {
        summary: visionData.visionSummary ?? "",
        warnings: Array.isArray(visionData.warnings)
          ? visionData.warnings
          : []
      }
    });

  } catch (error) {
    console.error("CTC Vision error:", error);

    res.status(500).json({
      error: "CTC Visionの解析に失敗した",
      detail: error?.message ?? "unknown error"
    });
  }
});

app.listen(PORT, () => {
  console.log(`CTC Server running on port ${PORT}`);
});
