import { Request, Response } from "express";
import * as service from "./auth.service";
import { loginSchema, registerSchema, emailSchema, tokenSchema, resetSchema } from "./auth.validation";
import { AppError } from "../../utils/errors";

export async function register(req: Request, res: Response) {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) throw new AppError(400, parsed.error.issues[0].message);
  res.status(201).json({ success: true, data: await service.register(parsed.data) });
}
export async function verifyEmail(req: Request, res: Response) {
  const parsed = tokenSchema.safeParse(req.body);
  if (!parsed.success) throw new AppError(400, "A valid token is required");
  res.json({ success: true, data: await service.verifyEmail(parsed.data.token) });
}
export async function resendVerification(req: Request, res: Response) {
  const parsed = emailSchema.safeParse(req.body);
  if (!parsed.success) throw new AppError(400, "A valid email is required");
  res.json({ success: true, data: await service.resendVerification(parsed.data.email) });
}
export async function login(req: Request, res: Response) {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) throw new AppError(400, parsed.error.issues[0].message);
  res.json({ success: true, data: await service.login(parsed.data.email, parsed.data.password) });
}
export async function refresh(req: Request, res: Response) {
  const token = req.body.refreshToken;
  if (typeof token !== "string") throw new AppError(400, "refreshToken is required");
  res.json({ success: true, data: await service.refreshSession(token) });
}
export async function logout(req: Request, res: Response) {
  await service.logout(req.userId!);
  res.json({ success: true, data: { message: "Logged out successfully" } });
}
export async function forgotPassword(req: Request, res: Response) {
  const parsed = emailSchema.safeParse(req.body);
  if (!parsed.success) throw new AppError(400, "A valid email is required");
  res.json({ success: true, data: await service.forgotPassword(parsed.data.email) });
}
export async function resetPassword(req: Request, res: Response) {
  const parsed = resetSchema.safeParse(req.body);
  if (!parsed.success) throw new AppError(400, parsed.error.issues[0].message);
  res.json({ success: true, data: await service.resetPassword(parsed.data.email, parsed.data.otp, parsed.data.newPassword) });
}
export async function googleSuccess(req: Request, res: Response) {
  const session = await service.googleLogin((req.user as any)._id.toString());
  res.redirect(`${process.env.CLIENT_URL || "http://localhost:5173"}/oauth-success?accessToken=${encodeURIComponent(session.accessToken)}&refreshToken=${encodeURIComponent(session.refreshToken)}`);
}
