// routes/context-chat.js
// 대화 맥락 유지 채팅 엔드포인트

// POST /api/context-chat  { message, conversationId? } → { reply, conversationId }
// conversationId 없이 첫 요청 → 새 대화 생성
// conversationId 포함 → 기존 대화 이어가기

import express from "express";
import OpenAI from "openai/index.mjs";
import { v4 as uuid } from "uuid";
import Conversation from "../models/Conversation.js";

const router = express.Router();
const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const SYSTEM_MESSAGE = { role: "system", content: "친절한 AI 어시스턴트입니다. 한국어로 답변하세요." };
const MAX_MESSAGES = 10; // 최근 10개 메시지만 유지 (토큰 한도 초과 방지)

router.post("/", async (req, res) => {
  const { message, conversationId: existingId } = req.body;

  if (!message) {
    return res.status(400).json({ error: "message 필드가 필요합니다." });
  }

  try {
    // 기존 대화 이어가거나 새 대화 시작
    const convId = existingId || uuid();
    let conv = await Conversation.findOne({ conversationId: convId });

    if (!conv) {
      conv = new Conversation({ conversationId: convId, messages: [] });
    }

    // 새 메시지 추가
    conv.messages.push({ role: "user", content: message });

    // 최근 N개로 트림 (오래된 메시지 제거)
    if (conv.messages.length > MAX_MESSAGES) {
      conv.messages = conv.messages.slice(-MAX_MESSAGES);
    }

    const response = await client.chat.completions.create({
      model: "gpt-5.4-mini",
      messages: [SYSTEM_MESSAGE, ...conv.messages],
    });

    const assistantMessage = response.choices[0].message.content;

    // assistant 응답도 이력에 저장
    conv.messages.push({ role: "assistant", content: assistantMessage });
    conv.updatedAt = new Date();
    await conv.save();

    res.json({ reply: assistantMessage, conversationId: convId });
  } catch (error) {
    console.error("context-chat 오류:", error.message);
    res.status(500).json({ error: "서버 오류가 발생했습니다." });
  }
});

export default router;
