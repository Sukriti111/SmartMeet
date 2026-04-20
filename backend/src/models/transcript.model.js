import mongoose, { Schema } from "mongoose";

const transcriptSchema = new Schema({
    meetingCode: { type: String, required: true },
    content: { type: String, required: true },
    createdAt: { type: Date, default: Date.now }
});

const Transcript = mongoose.model("Transcript", transcriptSchema);
export { Transcript };
