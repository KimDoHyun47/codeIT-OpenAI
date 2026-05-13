// routes/chat.js —
// /api/chat 기본 채팅 엔드포인트 (Moderation 포함)
// POST /api/chat  { message: "..." } → { reply: "..." }

import express from "express";
import OpenAI from "openai/index.mjs";
import { moderateInput } from "../middleware/moderation.js";

const router = express.Router();
const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

router.post("/", moderateInput, async (req, res) => {
  const { message } = req.body;

  if (!message) {
    return res.status(400).json({ error: "message 필드가 필요합니다." });
  }

  try {
    const response = await client.chat.completions.create({
      model: "gpt-5.4-mini",
      messages: [
        { role: "system", content: "당신은 친절한 AI 어시스턴트입니다. 한국어로 답변하세요." },
        { role: "user", content: message },
      ],
    });

    res.json({ reply: response.choices[0].message.content });
  } catch (error) {
    if (error.status === 429) {
      return res.status(429).json({ error: "요청 한도 초과. 잠시 후 재시도하세요." });
    }
    console.error("OpenAI API 오류:", error.message);
    res.status(500).json({ error: "서버 오류가 발생했습니다." });
  }
});

export default router;
