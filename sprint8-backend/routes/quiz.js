// routes/quiz.js
// 지리 퀴즈 API
// POST /api/quiz/start  {} → { quizId, question, options }
// POST /api/quiz/answer { quizId, userAnswer } → { correct, correctAnswer }

import express from "express";
import OpenAI from "openai/index.mjs";

const router = express.Router();
const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// 정답 서버 보관 (클라이언트에 절대 전달 금지)
const quizStore = new Map();

// ── 퀴즈 시작 ────────────────────────────────────────────
router.post("/start", async (req, res) => {
  try {
    const response = await client.chat.completions.create({
      model: "gpt-5.4-mini",
      messages: [
        { role: "system", content: "지리 퀴즈 출제자입니다." },
        { role: "user", content: "세계 수도 퀴즈 문제 1개를 만들어주세요." },
      ],
      // json_schema: 필드명·타입·필수 여부까지 보장 (json_object는 구조 미보장)
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "quiz",
          strict: true,
          schema: {
            type: "object",
            properties: {
              question: { type: "string" },
              options: { type: "array", items: { type: "string" } },
              answer: { type: "string", description: "정답 옵션 문자열" },
              explanation: { type: "string" },
            },
            required: ["question", "options", "answer", "explanation"],
            additionalProperties: false,
          },
        },
      },
    });

    const quiz = JSON.parse(response.choices[0].message.content);
    const quizId = Date.now().toString();

    // 정답은 서버에만 보관
    quizStore.set(quizId, quiz.answer);

    res.json({
      quizId,
      question: quiz.question,
      options: quiz.options,
      // answer는 절대 클라이언트에 전달하지 않음
    });
  } catch (error) {
    console.error("퀴즈 생성 오류:", error.message);
    res.status(500).json({ error: "퀴즈 생성에 실패했습니다." });
  }
});

// ── 정답 확인 ────────────────────────────────────────────
router.post("/answer", (req, res) => {
  const { quizId, userAnswer } = req.body;

  const correctAnswer = quizStore.get(quizId);
  if (!correctAnswer) {
    return res.status(404).json({ error: "퀴즈를 찾을 수 없습니다." });
  }

  const isCorrect = userAnswer === correctAnswer;
  quizStore.delete(quizId); // 사용 후 삭제

  res.json({ correct: isCorrect, correctAnswer });
});

export default router;
