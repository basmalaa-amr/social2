import { Request, Response } from "express";
import * as service from "./post.service";
import { createPostSchema, updatePostSchema } from "./post.validation";
import { AppError } from "../../utils/errors";

export async function create(req: Request, res: Response) {
  const parsed = createPostSchema.safeParse(req.body);
  if (!parsed.success) throw new AppError(400, parsed.error.issues[0].message);
  res.status(201).json({ success: true, data: await service.createPost(req.userId!, parsed.data) });
}
export async function list(req: Request, res: Response) {
  res.json({ success: true, data: await service.getPosts(req.userId) });
}
export async function get(req: Request, res: Response) {
  res.json({ success: true, data: await service.getPost(String(req.params.id), req.userId) });
}
export async function update(req: Request, res: Response) {
  const parsed = updatePostSchema.safeParse(req.body);
  if (!parsed.success) throw new AppError(400, parsed.error.issues[0].message);
  res.json({ success: true, data: await service.updatePost(String(req.params.id), req.userId!, parsed.data) });
}
export async function remove(req: Request, res: Response) {
  res.json({ success: true, data: await service.deletePost(String(req.params.id), req.userId!) });
}
