import httpStatus from "http-status";
import { Room } from "../models/room.model.js";
import { User } from "../models/user.model.js";

const generateMeetingCode = () => {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let result = "SMT-";
    for (let i = 0; i < 6; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
}

const createMeeting = async (req, res) => {
    const { token } = req.body;
    try {
        let hostName = "Guest";

        if (token) {
            const user = await User.findOne({ token: token });
            if (user) {
                hostName = user.name || user.username || "Guest";
            }
        }

        let isUnique = false;
        let meetingCode = "";

        while (!isUnique) {
            meetingCode = generateMeetingCode();
            const existingCode = await Room.findOne({ meetingCode });
            if (!existingCode) isUnique = true;
        }

        const newRoom = new Room({
            meetingCode: meetingCode,
            host: hostName,
            participants: [hostName]
        });
        await newRoom.save();

        return res.status(httpStatus.CREATED).json({ meetingCode });
    } catch (e) {
        return res.status(httpStatus.INTERNAL_SERVER_ERROR).json({ message: e.message });
    }
}

const validateMeeting = async (req, res) => {
    const { code } = req.body;

    if (!code) {
        return res.status(httpStatus.BAD_REQUEST).json({ message: "Meeting code required." });
    }

    try {
        const searchCode = String(code).trim().toUpperCase();

        if (!searchCode.startsWith("SMT-")) {
            return res.status(httpStatus.NOT_FOUND).json({ message: "Invalid meeting format." });
        }
        
        const room = await Room.findOne({ meetingCode: searchCode });
        
        if (room) {
            return res.status(httpStatus.OK).json({ valid: true });
        } else {
            return res.status(httpStatus.NOT_FOUND).json({ message: "Invalid meeting code. Please check and try again." });
        }
    } catch (e) {
        return res.status(httpStatus.INTERNAL_SERVER_ERROR).json({ message: e.message });
    }
}

export { createMeeting, validateMeeting };
