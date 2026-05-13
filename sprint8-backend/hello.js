// hello.js
// 첫 번째 API 호출 실습

import "dotenv/config";
import OpenAI from "openai";

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

async function main() {
  const response = await client.chat.completions.create({
    model: "gpt-5.4-mini",
    messages: [{ role: "user", content: "안녕! 나는 LLM 강의를 듣고 있어. 한 줄로 응원해줘." }],
  });

  // 응답 구조 전체 출력
  console.log("=== 전체 응답 구조 ===");
  console.log(JSON.stringify(response, null, 2));

  // 텍스트만 출력
  console.log("\n=== 모델 답변 ===");
  console.log(response.choices[0].message.content);

  // 토큰 사용량 확인 (비용 추적용)
  console.log("\n=== 토큰 사용량 ===");
  console.log(response.usage);
}

main();
