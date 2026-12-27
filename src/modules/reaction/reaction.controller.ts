import { Request, Response } from "express";
import { z } from "zod";
import * as service from "./reaction.service";
import { AppError } from "../../utils/errors";

const schema = z.object({ type: z.enum(["like", "love", "haha", "sad", "angry"]) });
export async function react(req: Request, res: Response) {
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) throw new AppError(400, parsed.error.issues[0].message);
  res.status(200).json({ success: true, data: await service.reactToPost(req.userId!, String(req.params.postId), parsed.data.type) });
}
export async function remove(req: Request, res: Response) {
  res.json({ success: true, data: await service.removePostReaction(req.userId!, String(req.params.postId)) });
}
export async function list(req: Request, res: Response) {
  res.json({ success: true, data: await service.getPostReactions(String(req.params.postId)) });
}
