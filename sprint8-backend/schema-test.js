// schema-test.js
// json_schema Structured Outputs 테스트
// 실행: node schema-test.js

import "dotenv/config";
import OpenAI from "openai";

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

async function main() {
  const response = await client.chat.completions.create({
    model: "gpt-5.4-mini",
    messages: [
      { role: "system", content: "호텔 정보 추출기입니다." },
      { role: "user", content: '리뷰에서 정보 추출: "조식이 훌륭했고 방이 넓었습니다. 위치는 명동이고 1박에 15만원이었어요."' },
    ],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "hotel_info",
        strict: true,
        schema: {
          type: "object",
          properties: {
            location: { type: "string", description: "호텔 위치" },
            price: { type: "number", description: "1박 가격 (원)" },
            highlights: { type: "array", items: { type: "string" }, description: "긍정 항목" },
            rating: { type: "number", description: "추정 평점 1-5" },
          },
          required: ["location", "price", "highlights", "rating"],
          additionalProperties: false,
        },
      },
    },
    max_completion_tokens: 200,
  });

  const result = JSON.parse(response.choices[0].message.content);
  console.log(result);
  // 예상 출력: { location: "명동", price: 150000, highlights: [...], rating: 4.5 }
}

main();
