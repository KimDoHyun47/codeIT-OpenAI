// routes/search.js —
// Responses API 웹 검색 엔드포인트
// POST /api/search           { query } → { answer, sources }
// POST /api/search-cached    { query } → { answer, fromCache }  (Redis 필요)

import express from "express";
import OpenAI from "openai/index.mjs";

const router = express.Router();
const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// ── 웹 검색 (캐시 없음) ──────────────────────────────────
router.post("/search", async (req, res) => {
  const { query } = req.body;
  if (!query) return res.status(400).json({ error: "query 필드가 필요합니다." });

  try {
    const response = await client.responses.create({
      model: "gpt-5.4-mini",
      input: query,
      tools: [{ type: "web_search_preview" }],
    });

    // output 배열에서 출처 URL 수집
    const sources = [];
    for (const item of response.output) {
      if (item.type === "message") {
        for (const content of item.content) {
          if (content.annotations) {
            for (const ann of content.annotations) {
              if (ann.type === "url_citation") {
                sources.push({ title: ann.title, url: ann.url });
              }
            }
          }
        }
      }
    }

    res.json({ answer: response.output_text, sources });
  } catch (error) {
    console.error("search 오류:", error.message);
    res.status(500).json({ error: "검색 중 오류가 발생했습니다." });
  }
});

// ── 웹 검색 + Redis 캐싱 (선택 실습) ────────────────────
// Redis가 없으면 이 엔드포인트는 동작하지 않는다.
// npm install ioredis 후 .env에 REDIS_URL 설정 필요.
// let redis = null;
// if (process.env.REDIS_URL) {
//   try {
//     const { default: Redis } = await import('ioredis');
//     redis = new Redis(process.env.REDIS_URL);
//   } catch {
//     console.warn('[Redis] ioredis 패키지 없음 — /api/search-cached 비활성화');
//   }
// }

// const CACHE_TTL = 3600; // 1시간

// router.post('/search-cached', async (req, res) => {
//   const { query } = req.body;
//   if (!query) return res.status(400).json({ error: 'query 필드가 필요합니다.' });

//   if (!redis) {
//     return res.status(503).json({ error: 'Redis 미설정. .env에 REDIS_URL을 추가하세요.' });
//   }

//   try {
//     const cacheKey = `llm:${Buffer.from(query).toString('base64')}`;

//     const cached = await redis.get(cacheKey);
//     if (cached) {
//       console.log('[Cache HIT]', query);
//       return res.json({ ...JSON.parse(cached), fromCache: true });
//     }

//     const response = await client.responses.create({
//       model: 'gpt-5.4-mini',
//       input: query,
//       tools: [{ type: 'web_search_preview' }],
//     });

//     const result = { answer: response.output_text, timestamp: new Date().toISOString() };
//     await redis.setex(cacheKey, CACHE_TTL, JSON.stringify(result));
//     console.log('[Cache MISS → 저장]', query);

//     res.json({ ...result, fromCache: false });

//   } catch (error) {
//     console.error('search-cached 오류:', error.message);
//     res.status(500).json({ error: '검색 중 오류가 발생했습니다.' });
//   }
// });

export default router;
