// routes/reviews.js
// 리뷰 분석 API
// POST /api/reviews/analyze  { reviewText } → { analysisId, sentiment, keywords, categories, suggestions, processingTime }
// GET  /api/reviews/history              → 최근 10건 분석 이력

import express from "express";
import ReviewAnalysis from "../models/ReviewAnalysis.js";
import { analyzeReview } from "../services/reviewAnalyzer.js";

const router = express.Router();

router.post("/analyze", async (req, res) => {
  const { reviewText } = req.body;

  if (!reviewText || reviewText.trim().length < 10) {
    return res.status(400).json({ error: "리뷰가 너무 짧습니다." });
  }

  try {
    const result = await analyzeReview(reviewText);
    const analysis = new ReviewAnalysis({ reviewText, ...result });
    await analysis.save();

    res.json({ analysisId: analysis._id, ...result });
  } catch (error) {
    console.error("리뷰 분석 오류:", error.message);
    res.status(500).json({ error: "분석 중 오류가 발생했습니다." });
  }
});

router.get("/history", async (req, res) => {
  try {
    const analyses = await ReviewAnalysis.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .select("reviewText sentiment.label createdAt processingTime");
    res.json(analyses);
  } catch (error) {
    res.status(500).json({ error: "이력 조회 실패" });
  }
});

export default router;
