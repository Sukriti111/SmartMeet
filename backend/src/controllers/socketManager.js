import { Server } from "socket.io";
import { ChatMessage } from "../models/chatMessage.model.js";
import { Room } from "../models/room.model.js";

let connections = {};

export const connectToSocket = (server) => {
  const io = new Server(server, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
      allowedHeaders: ["*"],
      credentials: true,
    },
  });

  io.on("connection", (socket) => {
    console.log("SOMETHING CONNECTED", socket.id);

    socket.on("join-call", async (room, userName) => {
      if (!connections[room]) connections[room] = [];

      socket.displayName = userName || "Guest";
      const existingUsers = connections[room];

      const usersData = existingUsers.map(id => {
          const targetSocket = io.sockets.sockets.get(id);
          return { id, name: targetSocket ? targetSocket.displayName : "Guest" };
      });
      socket.emit("users-in-room", usersData);

      connections[room].push(socket.id);

      existingUsers.forEach((id) => {
        io.to(id).emit("user-joined", socket.id, socket.displayName);
      });

      try {
        const pastMessages = await ChatMessage.find({
          meetingCode: room,
        }).sort({ timestamp: 1 });

        pastMessages.forEach((m) => {
          io.to(socket.id).emit(
            "chat-message",
            m.data,
            m.sender,
            null,
            m.timestamp
          );
        });
      } catch (err) {
        console.error("Error fetching chat messages:", err);
      }
    });

    socket.on("signal", (toId, message) => {
      io.to(toId).emit("signal", socket.id, message);
    });

    socket.on("chat-message", async (data, _ignoredSender) => {
      const room = Object.keys(connections).find((r) =>
        connections[r].includes(socket.id)
      );

      if (!room) return;

      const timestamp = new Date();
      const senderName = socket.displayName || "Guest";

      try {
        const newMsg = new ChatMessage({
          meetingCode: room,
          sender: senderName,
          data: data,
          timestamp: timestamp,
        });

        await newMsg.save();
      } catch (err) {
        console.error("Error saving chat message:", err);
      }

      connections[room].forEach((id) => {
        io.to(id).emit("chat-message", data, senderName, socket.id, timestamp);
      });
    });

    socket.on("peer-status", (status) => {
      const room = Object.keys(connections).find((r) =>
        connections[r].includes(socket.id)
      );
      if (!room) return;

      connections[room].forEach((id) => {
        if (id !== socket.id) {
          io.to(id).emit("peer-status", socket.id, status);
        }
      });
    });

    socket.on("screen-share", (isSharing) => {
      const room = Object.keys(connections).find((r) =>
        connections[r].includes(socket.id)
      );
      if (!room) return;

      connections[room].forEach((id) => {
        if (id !== socket.id) {
          io.to(id).emit("screen-share", socket.id, isSharing);
        }
      });
    });

    socket.on("disconnect", async () => {
      const room = Object.keys(connections).find((r) =>
        connections[r].includes(socket.id)
      );

      if (!room) return;

      connections[room] = connections[room].filter((id) => id !== socket.id);

      connections[room].forEach((id) => {
        io.to(id).emit("user-left", socket.id);
      });

      if (connections[room].length === 0) {
        delete connections[room];
        try {
            const roomRecord = await Room.findOne({ meetingCode: room });
            if (roomRecord) {
                const endTime = new Date();
                const durationMinutes = Math.round((endTime - roomRecord.createdAt) / 60000);
                roomRecord.duration = durationMinutes > 0 ? durationMinutes : 1;
                await roomRecord.save();
            }
        } catch(err) {
            console.error("Error updating room duration:", err);
        }
      }
    });
  });

  return io;
};