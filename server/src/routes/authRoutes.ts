import express from "express"
import { register, signIn, refreshAccessToken, activateAccount, googleAuth, getCurrentUser, logout, sessionLogout, forgotPassword, verifyOTP, resetPassword } from "../controllers/authController"

import upload from "../middleware/upload"
import validate from "../middleware/validator"
import { registerSchema } from "../validation/user.validation"
import verifyToken from "../middleware/verifyToken"

console.log("verifyToken type:", typeof verifyToken);
console.log("getCurrentUser type:", typeof getCurrentUser);
const router = express.Router()

router.post("/register", validate(registerSchema), register);
router.post("/activate/:id", activateAccount);
router.post("/signin", signIn);
router.post("/refresh-token", refreshAccessToken)
router.post("/google-login", googleAuth);
router.get("/get-current-user", verifyToken, getCurrentUser);
router.patch("/session-logout/:id", sessionLogout);
router.post("/logout", logout);
router.post("/forgot-password", forgotPassword);
router.post("/verify-otp", verifyOTP);
router.post("/reset-password", resetPassword);

export default router
