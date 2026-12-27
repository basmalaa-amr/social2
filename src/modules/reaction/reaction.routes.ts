import { Router } from "express";
import * as controller from "./reaction.controller";
import { protect } from "../../middleware/auth.middleware";
import { asyncHandler } from "../../utils/asyncHandler";

const router = Router();
router.get("/posts/:postId", asyncHandler(controller.list));
router.put("/posts/:postId", protect, asyncHandler(controller.react));
router.delete("/posts/:postId", protect, asyncHandler(controller.remove));
export default router;
