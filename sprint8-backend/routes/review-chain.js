// routes/review-chain.js
import express from "express";
import OpenAI from "openai/index.mjs";

const router = express.Router();
const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

router.post("/generate", async (req, res) => {
  const { topic, keywords } = req.body;

  // 1단계: 초안
  const draftRes = await client.chat.completions.create({
    model: "gpt-5.4-mini",
    messages: [
      { role: "system", content: "전문 리뷰 작성자입니다." },
      { role: "user", content: `주제: ${topic}\n키워드: ${keywords}\n300자 리뷰 초안을 작성하세요.` },
    ],
    max_completion_tokens: 500,
  });
  const draft = draftRes.choices[0].message.content;

  // 2단계: 품질 검토
  const reviewRes = await client.chat.completions.create({
    model: "gpt-5.4-mini",
    messages: [
      { role: "system", content: "리뷰 품질 평가자입니다. JSON으로만 답하세요." },
      { role: "user", content: `다음 리뷰의 개선점을 분석하세요:\n\n${draft}\n\n형식: {"issues": ["문제점1"], "score": 1-10}` },
    ],
    response_format: { type: "json_object" },
    max_completion_tokens: 300,
  });
  const reviewData = JSON.parse(reviewRes.choices[0].message.content);

  // 방어 코드: score나 issues가 없으면 3단계로 강제 진행
  if (typeof reviewData.score !== "number" || !Array.isArray(reviewData.issues)) {
    return res.status(500).json({ error: "품질 검토 응답 형식 오류" });
  }

  // 점수 8 이상이면 초안 그대로 사용
  if (reviewData.score >= 8) {
    return res.json({ result: draft, stages: 2, score: reviewData.score });
  }

  // 3단계: 개선
  const finalRes = await client.chat.completions.create({
    model: "gpt-5.4-mini",
    messages: [
      { role: "system", content: "전문 리뷰 작성자입니다." },
      { role: "user", content: `원본:\n${draft}\n\n개선사항:\n${reviewData.issues.join("\n")}\n\n개선된 버전을 작성하세요.` },
    ],
    max_completion_tokens: 500,
  });

  res.json({ result: finalRes.choices[0].message.content, stages: 3, score: reviewData.score });
});

export default router;
