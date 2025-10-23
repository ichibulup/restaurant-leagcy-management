import { z } from "zod";

export const listUsersSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  perPage: z.coerce.number().int().min(1).max(100).default(20),
  query: z.string().optional(),
});

export const userIdSchema = z.object({ userId: z.string().min(1) });

export const updateUserSchema = z.object({
  userId: z.string().min(1),
  metadata: z.record(z.string(), z.unknown()).optional(),
  email: z.string().email().optional(),
  phone: z.string().optional(),
});

export const inviteUserSchema = z.object({
  email: z.string().email(),
  redirectTo: z.string().url().optional(),
});

export const generateLinkSchema = z.object({
  type: z.enum(["magiclink", "signup", "recovery", "email_change"]),
  email: z.string().email(),
  redirectTo: z.string().url().optional(),
});
