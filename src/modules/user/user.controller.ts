import { Request, Response } from "express";
import * as service from "./user.service";
import { updateProfileSchema, privacySchema } from "./user.validation";
import { AppError } from "../../utils/errors";

export async function getMe(req: Request, res: Response) {
  res.json({ success: true, data: await service.getMe(req.userId!) });
}
export async function updateMe(req: Request, res: Response) {
  const parsed = updateProfileSchema.safeParse(req.body);
  if (!parsed.success) throw new AppError(400, parsed.error.issues[0].message);
  res.json({ success: true, data: await service.updateMe(req.userId!, parsed.data) });
}
export async function getProfile(req: Request, res: Response) {
  res.json({ success: true, data: await service.getProfile(req.userId, String(req.params.id)) });
}
export async function follow(req: Request, res: Response) {
  res.json({ success: true, data: await service.follow(req.userId!, String(req.params.id)) });
}
export async function unfollow(req: Request, res: Response) {
  res.json({ success: true, data: await service.unfollow(req.userId!, String(req.params.id)) });
}
export async function search(req: Request, res: Response) {
  res.json({ success: true, data: await service.searchUsers(req.userId, String(req.query.q || "")) });
}
export async function suggestions(req: Request, res: Response) {
  res.json({ success: true, data: await service.suggestions(req.userId!) });
}
export async function updatePrivacy(req: Request, res: Response) {
  const parsed = privacySchema.safeParse(req.body);
  if (!parsed.success) throw new AppError(400, "isPrivate must be true or false");
  res.json({ success: true, data: await service.updatePrivacy(req.userId!, parsed.data.isPrivate) });
}
