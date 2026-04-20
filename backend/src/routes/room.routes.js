import { Router } from "express";
import { createRoom, validateRoom } from "../controllers/room.controller.js";

const router = Router();

router.post("/create", createRoom);
router.get("/validate", validateRoom);

export default router;
