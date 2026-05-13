// length-test.js
// finish_reason "length" 발생 조건 확인
// 실행: node length-test.js

import "dotenv/config";
import OpenAI from "openai";

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

async function testLength(maxTokens, label) {
  const response = await client.chat.completions.create({
    model: "gpt-5.4-mini",
    messages: [{ role: "user", content: "한국의 4계절을 각각 두 문장으로 설명해줘." }],
    max_completion_tokens: maxTokens,
  });
  console.log(`\n[${label} / max_completion_tokens: ${maxTokens}]`);
  console.log(response.choices[0].message.content);
  console.log("finish_reason:", response.choices[0].finish_reason);
  console.log("---");
}

async function main() {
  await testLength(20, "너무 짧음"); // finish_reason: "length" → 응답이 중간에 잘림
  await testLength(500, "충분함"); // finish_reason: "stop"   → 정상 완료
}

main();
