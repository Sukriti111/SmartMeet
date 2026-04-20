import { Router } from "express";
import { saveTranscriptAndGenerateSummary, getMeetingSummary } from "../controllers/summary.controller.js";

const router = Router();
router.post("/generate", saveTranscriptAndGenerateSummary);
router.get("/:meetingCode", getMeetingSummary);

export default router;
