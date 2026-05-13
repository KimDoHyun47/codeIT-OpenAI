// routes/filter.js
// 호텔 리뷰 필터링 파이프라인 API
// POST /api/hotel/filter  { reviewText, strictnessLevel? } → { decision, reason, stageResults }
// strictnessLevel: "low" | "medium" | "high" (기본값: "medium")

import express from "express";
import { runFilterPipeline } from "../services/reviewPipeline.js";

const router = express.Router();

router.post("/filter", async (req, res) => {
  const { reviewText, strictnessLevel = "medium" } = req.body;

  if (!reviewText) {
    return res.status(400).json({ error: "reviewText 필드가 필요합니다." });
  }

  try {
    const result = await runFilterPipeline(reviewText, { strictnessLevel });
    res.json(result);
  } catch (error) {
    console.error("필터 파이프라인 오류:", error.message);
    res.status(500).json({ error: "필터링 중 오류가 발생했습니다." });
  }
});

export default router;
