import { Router } from "express";
import passport from "passport";
import rateLimit from "express-rate-limit";
import * as controller from "./auth.controller";
import { asyncHandler } from "../../utils/asyncHandler";
import { protect } from "../../middleware/auth.middleware";

const router = Router();
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: true, legacyHeaders: false });

router.use(authLimiter);
router.post("/register", asyncHandler(controller.register));
router.post("/verify-email", asyncHandler(controller.verifyEmail));
router.post("/resend-verification", asyncHandler(controller.resendVerification));
router.post("/login", asyncHandler(controller.login));
router.post("/refresh", asyncHandler(controller.refresh));
router.post("/logout", protect, asyncHandler(controller.logout));
router.post("/forgot-password", asyncHandler(controller.forgotPassword));
router.post("/reset-password", asyncHandler(controller.resetPassword));

router.get("/google", passport.authenticate("google", { scope: ["profile", "email"], session: false }));
router.get("/google/callback",
  passport.authenticate("google", { failureRedirect: "/api/auth/google/failure", session: false }),
  asyncHandler(controller.googleSuccess)
);
router.get("/google/failure", (_req, res) => res.status(401).json({ success: false, message: "Google sign-in failed" }));

export default router;
