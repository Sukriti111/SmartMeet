import mongoose, { Schema } from "mongoose";

const chatMessageSchema = new Schema({
    meetingCode: { type: String, required: true },
    sender: { type: String, default: "Guest" },
    data: { type: String, required: true },
    timestamp: { type: Date, default: Date.now }
});

const ChatMessage = mongoose.model("ChatMessage", chatMessageSchema);

export { ChatMessage };