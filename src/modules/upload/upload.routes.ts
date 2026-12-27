import { Router } from "express";
import { protect } from "../../middleware/auth.middleware";
import { asyncHandler } from "../../utils/asyncHandler";
import { uploadProfilePicture } from "./upload.middleware";
import * as controller from "./upload.controller";

const router = Router();
router.patch("/profile-picture", protect, uploadProfilePicture, asyncHandler(controller.profilePicture));
export default router;
