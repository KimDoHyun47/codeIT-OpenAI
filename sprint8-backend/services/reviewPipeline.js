// services/reviewPipeline.js
// 4단계 리뷰 필터링 파이프라인
// Short-circuit 패턴: 앞 단계 실패 시 즉시 중단 → 불필요한 API 비용 제거

import OpenAI from "openai/index.mjs";

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// ── 1단계: Moderation (OpenAI 무료 API) ──────────────────
async function checkModeration(reviewText) {
  const moderation = await client.moderations.create({
    model: "omni-moderation-latest",
    input: reviewText,
  });
  return {
    passed: !moderation.results[0].flagged,
    stage: "moderation",
  };
}

// ── 2단계: 진위 검사 ──────────────────────────────────────
async function checkAuthenticity(reviewText) {
  const res = await client.chat.completions.create({
    model: "gpt-5.4-mini",
    messages: [
      { role: "system", content: "리뷰 진위 검사 전문가입니다. JSON으로만 답하세요." },
      {
        role: "user",
        content: `진짜 고객 리뷰인지 판별:\n"${reviewText}"\n형식: {"isAuthentic": true/false, "confidence": 0.0-1.0, "reason": "이유"}`,
      },
    ],
    response_format: { type: "json_object" },
    max_completion_tokens: 150,
  });
  const result = JSON.parse(res.choices[0].message.content);
  return {
    passed: result.isAuthentic && result.confidence >= 0.6,
    stage: "authenticity",
    reason: result.reason,
  };
}

// ── 3단계: 품질 평가 ──────────────────────────────────────
// strictnessLevel: "low"(임계값 3) / "medium"(5) / "high"(7)
async function checkQuality(reviewText, strictnessLevel = "medium") {
  const thresholds = { low: 3, medium: 5, high: 7 };
  const threshold = thresholds[strictnessLevel];

  const res = await client.chat.completions.create({
    model: "gpt-5.4-mini",
    messages: [
      { role: "system", content: "리뷰 품질 평가자입니다. JSON으로만 답하세요." },
      { role: "user", content: `품질 평가 (1-10점):\n"${reviewText}"\n형식: {"score": 1-10, "feedback": "평가 요약"}` },
    ],
    response_format: { type: "json_object" },
    max_completion_tokens: 200,
  });
  const result = JSON.parse(res.choices[0].message.content);
  return {
    passed: result.score >= threshold,
    stage: "quality",
    score: result.score,
    feedback: result.feedback,
    threshold,
  };
}

// ── 4단계: 최종 결정 ──────────────────────────────────────
async function makeFinalDecision(reviewText, stageResults) {
  const summary = stageResults.map((r) => `${r.stage}: ${r.passed ? "통과" : "실패"}`).join(", ");
  const res = await client.chat.completions.create({
    model: "gpt-5.4-mini",
    messages: [
      { role: "system", content: "리뷰 승인 담당자입니다. JSON으로만 답하세요." },
      {
        role: "user",
        content: `리뷰: "${reviewText}"\n결과: ${summary}\n형식: {"decision": "approved/conditional/rejected", "reason": "이유", "displayNote": "사용자 메시지"}`,
      },
    ],
    response_format: { type: "json_object" },
    max_completion_tokens: 200,
  });
  return JSON.parse(res.choices[0].message.content);
}

// ── 전체 파이프라인 실행 ──────────────────────────────────
async function runFilterPipeline(reviewText, options = {}) {
  const { strictnessLevel = "medium" } = options;
  const stageResults = [];

  // Short-circuit: 각 단계 실패 시 즉시 반환
  const mod = await checkModeration(reviewText);
  stageResults.push(mod);
  if (!mod.passed) return { decision: "rejected", reason: "유해 콘텐츠", stageResults };

  const auth = await checkAuthenticity(reviewText);
  stageResults.push(auth);
  if (!auth.passed) return { decision: "rejected", reason: "신뢰할 수 없는 리뷰", stageResults };

  const quality = await checkQuality(reviewText, strictnessLevel);
  stageResults.push(quality);
  // 품질 미달이어도 4단계(최종 결정)는 실행 — conditional 판정 가능

  const final = await makeFinalDecision(reviewText, stageResults);
  return { ...final, stageResults };
}

export { runFilterPipeline };
