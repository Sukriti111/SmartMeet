import { Router } from "express";
import { addToHistory, getUserHistory, login, register, googleSignIn, getProfile, updateProfile } from "../controllers/user.controller.js";

const router = Router();

router.route("/login").post(login);
router.route("/register").post(register);
router.route("/add_to_activity").post(addToHistory);
router.route("/get_all_activity").get(getUserHistory);
router.route("/get_profile").get(getProfile);
router.route("/google-signin").post(googleSignIn);
router.route("/update_profile").post(updateProfile);

export default router;