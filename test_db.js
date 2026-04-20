import mongoose from "mongoose";
import { Meeting } from "./backend/src/models/meeting.model.js";

async function verify() {
  await mongoose.connect("mongodb+srv://imdigitalashish:imdigitalashish@cluster0.cujabk4.mongodb.net/");
  const doc = await Meeting.findOne({ meetingCode: "789" });
  console.log("Check 789:", doc);
  process.exit(0);
}
verify();
