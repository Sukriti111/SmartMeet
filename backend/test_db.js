import mongoose from "mongoose";

async function run() {
  await mongoose.connect("mongodb+srv://imdigitalashish:imdigitalashish@cluster0.cujabk4.mongodb.net/");
  const Meeting = mongoose.connection.model("Meeting", new mongoose.Schema({ meetingCode: String, status: String }, { strict: false }));
  const docs = await Meeting.find({});
  console.log("ALL MEETINGS:", docs);
  process.exit(0);
}
run();
