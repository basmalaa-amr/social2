import { z } from "zod";

export const createPostSchema = z.object({
  content: z.string().max(2000).optional(),
  visibility: z.enum(["public", "followers", "private"]).optional(),
  image: z.string().url().optional()
});
export const updatePostSchema = z.object({
  content: z.string().max(2000).optional(),
  visibility: z.enum(["public", "followers", "private"]).optional()
}).refine((data) => data.content !== undefined || data.visibility !== undefined, "At least one field is required");
