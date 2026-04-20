import express from "express";
import { createServer } from "node:http";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

import userRoutes from "./routes/users.routes.js";
import meetingRoutes from "./routes/meeting.routes.js";
import summaryRoutes from "./routes/summary.routes.js";
import { connectToSocket } from "./controllers/socketManager.js";

const app = express();

app.use(
  cors({
    origin: true, 
    methods: ["GET", "POST"],
    credentials: true,
  })
);

app.use(express.json({ limit: "40kb" }));
app.use(express.urlencoded({ limit: "40kb", extended: true }));

app.use("/api/v1/users", userRoutes);
app.use("/api/v1/meetings", meetingRoutes);
app.use("/api/v1/summary", summaryRoutes);

const server = createServer(app);

connectToSocket(server);

const PORT = process.env.PORT || 8000;

const start = async () => {
  try {
    const connectionDb = await mongoose.connect(
      process.env.MONGO_URI || "mongodb+srv://imdigitalashish:imdigitalashish@cluster0.cujabk4.mongodb.net/"
    );

    console.log(
      `MONGO Connected DB Host: ${connectionDb.connection.host}`
    );
 
    server.listen(PORT, "0.0.0.0", () => {
      console.log(`Server running on port ${PORT}`);
    });

  } catch (err) {
    console.error("Server failed:", err);
  }
};

start();