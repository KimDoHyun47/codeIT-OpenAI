// params-test.js
// temperature 파라미터 실험
// 실행: node params-test.js

import "dotenv/config";
import OpenAI from "openai";

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

async function testParams(temperature, label) {
  const response = await client.chat.completions.create({
    model: "gpt-5.4-mini",
    messages: [{ role: "user", content: "창의적인 카페 이름을 하나 지어줘." }],
    temperature,
    max_completion_tokens: 50,
  });
  console.log(`[${label} / temperature: ${temperature}]`);
  console.log(response.choices[0].message.content);
  console.log("finish_reason:", response.choices[0].finish_reason);
  console.log("---");
}

async function main() {
  await testParams(0.0, "결정론적 1회");
  await testParams(0.0, "결정론적 2회"); // 거의 같은 결과 (GPT-5는 완전 결정론 미보장, 미세 차이 가능)
  await testParams(1.5, "창의적 1회");
  await testParams(1.5, "창의적 2회"); // 매번 다른 결과 → temperature 효과 확인
}

main();
