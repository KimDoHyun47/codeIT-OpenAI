// models/ReviewAnalysis.js
// 리뷰 분석 결과 MongoDB 스키마

import mongoose from "mongoose";

const ReviewAnalysisSchema = new mongoose.Schema({
  reviewText: { type: String, required: true },
  sentiment: {
    label: { type: String, enum: ["positive", "negative", "neutral"] },
    score: { type: Number, min: 0, max: 1 },
    summary: { type: String },
  },
  keywords: [{ type: String }],
  categories: [{ type: String }],
  suggestions: [{ type: String }],
  processingTime: { type: Number }, // 밀리초 단위
  createdAt: { type: Date, default: Date.now },
});

ReviewAnalysisSchema.index({ createdAt: -1 }); // 최신순 조회 최적화

export default mongoose.model("ReviewAnalysis", ReviewAnalysisSchema);
