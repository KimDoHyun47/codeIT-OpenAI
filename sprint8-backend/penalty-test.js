// penalty-test.js
// frequency_penalty 반복 억제 실험
// 실행: node penalty-test.js

import "dotenv/config";
import OpenAI from "openai";

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

async function testPenalty(penalty, label) {
  const response = await client.chat.completions.create({
    model: "gpt-5.4-mini",
    messages: [{ role: "user", content: "좋은 레스토랑의 특징을 설명해줘. 최대한 길게 설명해줘." }],
    frequency_penalty: penalty,
    max_completion_tokens: 200,
  });
  console.log(`\n[${label} / frequency_penalty: ${penalty}]`);
  console.log(response.choices[0].message.content);
  console.log("---");
}

async function main() {
  await testPenalty(0.0, "패널티 없음"); // 같은 단어 반복 가능
  await testPenalty(1.5, "패널티 높음"); // 반복 억제, 표현 다양화
}

main();
