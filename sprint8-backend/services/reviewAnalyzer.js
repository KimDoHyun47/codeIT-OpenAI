// services/reviewAnalyzer.js
// 3단계 리뷰 분석 파이프라인

import OpenAI from "openai/index.mjs";

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

async function analyzeReview(reviewText) {
  const startTime = Date.now();

  // 1·2단계: 서로 독립적이므로 Promise.all로 병렬 실행
  const [sentimentRes, keywordRes] = await Promise.all([
    // 1단계: 감성 분석
    client.chat.completions.create({
      model: "gpt-5.4-mini",
      messages: [
        { role: "system", content: "감성 분석 전문가입니다. JSON으로만 답하세요." },
        {
          role: "user",
          content: `리뷰 감성 분석:\n"${reviewText}"\n형식: {"label": "positive/negative/neutral", "score": 0.0-1.0, "summary": "한줄 요약"}`,
        },
      ],
      response_format: { type: "json_object" },
      max_completion_tokens: 150,
    }),
    // 2단계: 키워드 추출
    client.chat.completions.create({
      model: "gpt-5.4-mini",
      messages: [
        { role: "system", content: "텍스트 분석 전문가입니다. JSON으로만 답하세요." },
        {
          role: "user",
          content: `키워드·카테고리 추출:\n"${reviewText}"\n형식: {"keywords": ["키워드1"], "categories": ["음식", "서비스"]}`,
        },
      ],
      response_format: { type: "json_object" },
      max_completion_tokens: 200,
    }),
  ]);

  const sentiment = JSON.parse(sentimentRes.choices[0].message.content);
  const keywordData = JSON.parse(keywordRes.choices[0].message.content);

  // 3단계: 개선 제안 (1·2단계 결과에 의존 → 반드시 순차 실행)
  const suggestionRes = await client.chat.completions.create({
    model: "gpt-5.4-mini",
    messages: [
      { role: "system", content: "비즈니스 컨설턴트입니다. JSON으로만 답하세요." },
      {
        role: "user",
        content: `리뷰: "${reviewText}"\n감성: ${sentiment.label} (${sentiment.summary})\n카테고리: ${keywordData.categories.join(", ")}\n\n개선 제안 3가지:\n형식: {"suggestions": ["제안1", "제안2", "제안3"]}`,
      },
    ],
    response_format: { type: "json_object" },
    max_completion_tokens: 300,
  });
  const suggestionData = JSON.parse(suggestionRes.choices[0].message.content);

  return {
    sentiment,
    keywords: keywordData.keywords,
    categories: keywordData.categories,
    suggestions: suggestionData.suggestions,
    processingTime: Date.now() - startTime,
  };
}

export { analyzeReview };
