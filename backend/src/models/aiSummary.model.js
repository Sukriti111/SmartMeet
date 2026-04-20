import mongoose, { Schema } from "mongoose";

const aiSummarySchema = new Schema({
    meetingCode: { type: String, required: true },
    summary: { type: String, required: true },
    keyPoints: { type: [String], required: true },
    highlights: { type: [String] },
    createdAt: { type: Date, default: Date.now }
});

const AISummary = mongoose.model("AISummary", aiSummarySchema);
export { AISummary };
