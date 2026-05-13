// server.js — 스프린트8 LLM 백엔드 메인 서버

import cors from "cors";
import "dotenv/config";
import express from "express";
import mongoose from "mongoose";

// ── 라우터 임포트 ─────────────────────────────────────────
import chatRouter from "./routes/chat.js";
import contextChatRouter from "./routes/context-chat.js";
import filterRouter from "./routes/filter.js";
import quizRouter from "./routes/quiz.js";
import reviewChainRouter from "./routes/review-chain.js";
import reviewsRouter from "./routes/reviews.js";
import searchRouter from "./routes/search.js";
import streamRouter from "./routes/stream.js";

const app = express();

// ── 미들웨어 ──────────────────────────────────────────────
app.use(cors());
app.use(express.json());

// ── MongoDB 연결  ─────────────────────────
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => console.log("MongoDB 연결됨"))
  .catch((err) => console.warn("MongoDB 미연결 (05단원 이후 필요):", err.message));

// ── 라우터 등록 ───────────────────────────────────────────
app.use("/api/chat", chatRouter); // POST /api/chat
app.use("/api/stream", streamRouter); // POST /api/stream
app.use("/api/context-chat", contextChatRouter); // POST /api/context-chat
app.use("/api/quiz", quizRouter); // POST /api/quiz/start, /api/quiz/answer
app.use("/api/review-chain", reviewChainRouter); // POST /api/review-chain/generate
app.use("/api/reviews", reviewsRouter); // POST /api/reviews/analyze, GET /api/reviews/history
app.use("/api/hotel", filterRouter); // POST /api/hotel/filter
app.use("/api", searchRouter); // POST /api/search

// ── 서버 시작 ─────────────────────────────────────────────
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`서버 실행 중: http://localhost:${PORT}`);
});
