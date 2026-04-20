import httpStatus from "http-status";
import { Room } from "../models/room.model.js";

const generateMeetingCode = () => {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let result = "SMT-";
    for (let i = 0; i < 6; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
}

const createRoom = async (req, res) => {
    try {
        let isUnique = false;
        let meetingCode = "";

        while (!isUnique) {
            meetingCode = generateMeetingCode();
            const existingRoom = await Room.findOne({ meetingCode });
            if (!existingRoom) {
                isUnique = true;
            }
        }

        const newRoom = new Room({ meetingCode });
        await newRoom.save();

        return res.status(httpStatus.CREATED).json({ meetingCode });
    } catch (e) {
        return res.status(httpStatus.INTERNAL_SERVER_ERROR).json({ message: `Error creating room: ${e}` });
    }
}

const validateRoom = async (req, res) => {
    const { code } = req.query;

    if (!code) {
        return res.status(httpStatus.BAD_REQUEST).json({ message: "Meeting code is required" });
    }

    try {
        const room = await Room.findOne({ meetingCode: code });
        if (room) {
            return res.status(httpStatus.OK).json({ valid: true });
        } else {
            return res.status(httpStatus.NOT_FOUND).json({ message: "Invalid meeting code. Please check and try again." });
        }
    } catch (e) {
        return res.status(httpStatus.INTERNAL_SERVER_ERROR).json({ message: `Error validating room: ${e}` });
    }
}

export { createRoom, validateRoom };
