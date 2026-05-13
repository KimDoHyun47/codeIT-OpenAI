// middleware/moderation.js
// Express 미들웨어 함수: LLM 호출 전 Moderation API로 입력 검사

import OpenAI from "openai/index.mjs";

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

async function moderateInput(req, res, next) {
  const { message } = req.body;
  if (!message) return next(); // message 없으면 통과 (하위 핸들러에서 처리)

  try {
    const moderation = await client.moderations.create({
      model: "omni-moderation-latest",
      input: message,
    });

    const result = moderation.results[0];

    if (result.flagged) {
      const flaggedCategories = Object.entries(result.categories)
        .filter(([, flagged]) => flagged)
        .map(([category]) => category);

      console.warn("[Moderation] 위반 카테고리:", flaggedCategories.join(", "));
      return res.status(400).json({
        error: "부적절한 내용이 포함되어 있습니다.",
        categories: flaggedCategories,
      });
    }

    next(); // 정상 → 다음 핸들러로 이동
  } catch (error) {
    // Moderation API 장애 시 통과 (서비스 중단 방지)
    console.error("[Moderation Error]:", error.message);
    next();
  }
}

export { moderateInput };
