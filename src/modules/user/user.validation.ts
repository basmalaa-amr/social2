import { z } from "zod";

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(60).optional(),
  username: z.string().trim().min(3).max(30).regex(/^[a-zA-Z0-9_]+$/).optional(),
  bio: z.string().max(160).optional(),
  profilePicture: z.string().url().optional()
}).strict();
export const privacySchema = z.object({ isPrivate: z.boolean() });
