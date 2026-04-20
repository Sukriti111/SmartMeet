import httpStatus from "http-status";
import { User } from "../models/user.model.js";
import bcrypt from "bcrypt";
import crypto from "crypto";
import { Meeting } from "../models/meeting.model.js";
import { Room } from "../models/room.model.js";
import { OAuth2Client } from "google-auth-library";

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

export const googleSignIn = async (req, res) => {
    const { credential } = req.body;
    try {
        const ticket = await client.verifyIdToken({
            idToken: credential,
            audience: process.env.GOOGLE_CLIENT_ID,
        });
        const payload = ticket.getPayload();
        const { email, name } = payload;

        let user = await User.findOne({ username: email });
        
        if (!user) {
            const randomPassword = crypto.randomBytes(16).toString("hex");
            const hashedPassword = await bcrypt.hash(randomPassword, 10);
            
            user = new User({
                name: name,
                username: email,
                password: hashedPassword
            });
        } else {
            if (name && user.name !== name) {
                user.name = name;
            }
        }

        let token = crypto.randomBytes(20).toString("hex");
        user.token = token;
        await user.save();
        
        return res.status(httpStatus.OK).json({ token: token, name: user.name, username: user.username, message: "Google Sign-In successful" });
    } catch (e) {
        return res.status(500).json({ message: `Google Sign-In failed: ${e.message}` });
    }
}

const login = async (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ message: "Please Provide" })
    }

    try {
        const user = await User.findOne({ username });
        if (!user) {
            return res.status(httpStatus.NOT_FOUND).json({ message: "User Not Found" })
        }

        let isPasswordCorrect = await bcrypt.compare(password, user.password)

        if (isPasswordCorrect) {
            let token = crypto.randomBytes(20).toString("hex");

            user.token = token;
            await user.save();
            return res.status(httpStatus.OK).json({ token: token, name: user.name, username: user.username })
        } else {
            return res.status(httpStatus.UNAUTHORIZED).json({ message: "Invalid Username or password" })
        }

    } catch (e) {
        return res.status(500).json({ message: `Something went wrong ${e}` })
    }
}

const register = async (req, res) => {
    const { name, username, password } = req.body;

    try {
        const existingUser = await User.findOne({ username });
        if (existingUser) {
            return res.status(httpStatus.FOUND).json({ message: "User already exists" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = new User({
            name: name,
            username: username,
            password: hashedPassword
        });

        await newUser.save();

        res.status(httpStatus.CREATED).json({ message: "User Registered" })

    } catch (e) {
        res.json({ message: `Something went wrong ${e}` })
    }

}

const getUserHistory = async (req, res) => {
    const { token } = req.query;

    try {
        const user = await User.findOne({ token: token });
        if (!user) {
            return res.status(httpStatus.NOT_FOUND).json({ message: "User not found" });
        }

        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        const meetings = await Meeting.find({ 
            user_id: user.username,
            createdAt: { $gte: thirtyDaysAgo }
        }).sort({ createdAt: -1 });

        const historyResponse = [];
        for (let m of meetings) {
            const room = await Room.findOne({ meetingCode: m.meetingCode });
            if (room) {
                historyResponse.push({
                    meetingCode: m.meetingCode,
                    date: m.createdAt,
                    host: room.host || "Unknown",
                    duration: room.duration || 0,
                    participantCount: room.participants ? room.participants.length : 0
                });
            }
        }

        res.json(historyResponse);
    } catch (e) {
        res.json({ message: `Something went wrong ${e}` })
    }
}

const getProfile = async (req, res) => {
    const { token } = req.query;

    try {
        const user = await User.findOne({ token: token });
        if (!user) {
            return res.status(httpStatus.NOT_FOUND).json({ message: "User not found" });
        }

        res.json({
            name: user.name,
            username: user.username
        });
    } catch (e) {
        res.json({ message: `Something went wrong ${e}` });
    }
}

const addToHistory = async (req, res) => {
    const { token, meeting_code } = req.body;

    try {
        const user = await User.findOne({ token: token });

        const existingHistory = await Meeting.findOne({ user_id: user.username, meetingCode: meeting_code });
        if (!existingHistory) {
            const newMeeting = new Meeting({
                user_id: user.username,
                meetingCode: meeting_code
            });
            await newMeeting.save();
        }

        const room = await Room.findOne({ meetingCode: meeting_code });
        if (room) {
            if (!room.host) {
                room.host = user.name;
            }
            if (!room.participants.includes(user.name)) {
                room.participants.push(user.name);
                await room.save();
            }
        }

        res.status(httpStatus.CREATED).json({ message: "Added code to history" })
    } catch (e) {
        res.json({ message: `Something went wrong ${e}` })
    }
}

const updateProfile = async (req, res) => {
    // Check Authorization header or fallback to body token
    const authHeader = req.headers.authorization;
    let token = req.body.token;
    if (authHeader && authHeader.startsWith('Bearer ')) {
        token = authHeader.split(' ')[1];
    }
    
    const { name, currentPassword, newPassword } = req.body;

    try {
        const user = await User.findOne({ token: token });
        if (!user) {
            return res.status(httpStatus.NOT_FOUND).json({ message: "User not found" });
        }

        if (name) {
            user.name = name;
        }

        if (currentPassword && newPassword) {
            const isPasswordCorrect = await bcrypt.compare(currentPassword, user.password);
            if (!isPasswordCorrect) {
                 return res.status(httpStatus.UNAUTHORIZED).json({ message: "Incorrect current password" });
            }
            if (newPassword.length < 6) {
                 return res.status(httpStatus.BAD_REQUEST).json({ message: "Password must be at least 6 characters" });
            }
            user.password = await bcrypt.hash(newPassword, 10);
        }

        await user.save();
        res.status(httpStatus.OK).json({ success: true, user: user });
    } catch (e) {
        res.status(500).json({ message: `Something went wrong ${e}` });
    }
};

export { login, register, getUserHistory, addToHistory, getProfile, updateProfile }