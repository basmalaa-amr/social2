import { Router } from "express";
import * as controller from "./post.controller";
import { protect } from "../../middleware/auth.middleware";
import { asyncHandler } from "../../utils/asyncHandler";

const router = Router();
router.get("/", asyncHandler(controller.list));
router.post("/", protect, asyncHandler(controller.create));
router.get("/:id", asyncHandler(controller.get));
router.patch("/:id", protect, asyncHandler(controller.update));
router.delete("/:id", protect, asyncHandler(controller.remove));
export default router;
