import { Router } from "express";
import * as controller from "./user.controller";
import { asyncHandler } from "../../utils/asyncHandler";
import { protect } from "../../middleware/auth.middleware";

const router = Router();
router.get("/search", asyncHandler(controller.search));
router.get("/suggestions", protect, asyncHandler(controller.suggestions));
router.get("/me", protect, asyncHandler(controller.getMe));
router.patch("/me", protect, asyncHandler(controller.updateMe));
router.patch("/me/privacy", protect, asyncHandler(controller.updatePrivacy));
router.get("/:id", asyncHandler(controller.getProfile));
router.post("/:id/follow", protect, asyncHandler(controller.follow));
router.delete("/:id/follow", protect, asyncHandler(controller.unfollow));

export default router;
