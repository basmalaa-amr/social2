import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(60),
  username: z.string().trim().min(3).max(30).regex(/^[a-zA-Z0-9_]+$/),
  email: z.string().email(),
  password: z.string().min(8).max(100)
});
export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});
export const emailSchema = z.object({ email: z.string().email() });
export const tokenSchema = z.object({ token: z.string().min(20) });
export const resetSchema = z.object({
  email: z.string().email(),
  otp: z.string().length(6).regex(/^[0-9]+$/),
  newPassword: z.string().min(8).max(100)
});
