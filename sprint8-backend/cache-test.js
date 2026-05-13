// cache-test.js
// Prompt Caching 캐시 히트 확인
// 실행: node cache-test.js

import "dotenv/config";
import OpenAI from "openai";

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// 캐싱 발동 조건: 1,024 토큰 이상
// 한글은 영어보다 토큰 효율이 낮으므로 repeat(150)으로 충분한 토큰 수 확보
// (약 1,500~2,000 토큰 수준 → 캐시 히트 보장)
const LONG_SYSTEM = "당신은 호텔 서비스 전문가입니다. ".repeat(150);

async function callWithCache(label) {
  const response = await client.chat.completions.create({
    model: "gpt-5.4-mini",
    messages: [
      { role: "system", content: LONG_SYSTEM },
      { role: "user", content: "체크인 시간이 언제야?" },
    ],
    max_completion_tokens: 50,
  });

  // usage 전체 출력 추가
  console.log(`[${label}] usage 전체:`, JSON.stringify(response.usage, null, 2));
}

async function main() {
  await callWithCache("1회차");
  await new Promise((r) => setTimeout(r, 5000)); // 5초
  await callWithCache("2회차");
  await new Promise((r) => setTimeout(r, 1000));
  await callWithCache("3회차");
  await new Promise((r) => setTimeout(r, 1000));
  await callWithCache("4회차");
}

main();
