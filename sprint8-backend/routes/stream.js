// routes/stream.js
// SSE 스트리밍 엔드포인트
// POST /api/stream  { message: "..." } → SSE 스트림 (text/event-stream)

import express from "express";
import OpenAI from "openai/index.mjs";

const router = express.Router();
const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

router.post("/", async (req, res) => {
  const { message } = req.body;

  if (!message) {
    return res.status(400).json({ error: "message 필드가 필요합니다." });
  }

  // SSE 헤더 설정
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders(); // 헤더 즉시 전송

  try {
    const stream = await client.chat.completions.create({
      model: "gpt-5.4-mini",
      messages: [
        { role: "system", content: "친절한 AI 어시스턴트입니다." },
        { role: "user", content: message },
      ],
      stream: true,
    });

    // 청크가 도착할 때마다 클라이언트로 전송
    for await (const chunk of stream) {
      const delta = chunk.choices[0]?.delta?.content || "";
      if (delta) {
        // SSE 포맷: "data: {...}\n\n"
        res.write(`data: ${JSON.stringify({ content: delta })}\n\n`);
      }
    }

    // 스트리밍 완료 신호
    res.write("data: [DONE]\n\n");
    res.end();
  } catch (error) {
    res.write(`data: ${JSON.stringify({ error: error.message })}\n\n`);
    res.end();
  }
});

export default router;
