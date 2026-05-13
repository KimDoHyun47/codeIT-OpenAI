// stream-test.js
// 스트리밍 출력 확인
// 실행: node stream-test.js

import "dotenv/config";
import OpenAI from "openai";

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

async function main() {
  console.log("스트리밍 시작...\n");

  const stream = await client.chat.completions.create({
    model: "gpt-5.4-mini",
    messages: [{ role: "user", content: "한국의 4계절을 각각 한 문장으로 설명해줘." }],
    stream: true,
  });

  for await (const chunk of stream) {
    const delta = chunk.choices[0]?.delta?.content || "";
    process.stdout.write(delta); // 글자 단위로 출력
  }

  console.log("\n\n스트리밍 완료");
}

main();
