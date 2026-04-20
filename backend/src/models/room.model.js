import mongoose, { Schema } from "mongoose";

const roomSchema = new Schema(
    {
        meetingCode: { type: String, required: true, unique: true },
        createdAt: { type: Date, default: Date.now, required: true },
        host: { type: String },
        duration: { type: Number, default: 0 },
        participants: [{ type: String }]
    }
)

const Room = mongoose.model("Room", roomSchema);
export { Room };
