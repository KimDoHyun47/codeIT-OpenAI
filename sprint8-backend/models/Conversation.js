// models/Conversation.js
// 대화 이력 MongoDB 스키마

import mongoose from "mongoose";

const MessageSchema = new mongoose.Schema(
  {
    role: { type: String, enum: ["system", "user", "assistant"], required: true },
    content: { type: String, required: true },
  },
  { _id: false },
);

const ConversationSchema = new mongoose.Schema({
  conversationId: { type: String, required: true, unique: true, index: true },
  messages: [MessageSchema],
  updatedAt: { type: Date, default: Date.now },
});

export default mongoose.model("Conversation", ConversationSchema);
