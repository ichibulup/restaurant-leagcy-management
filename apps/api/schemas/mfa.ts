import { z } from "zod";

export const enrollTotpSchema = z.object({
  accessToken: z.string().min(10).optional(),
});

export const verifyTotpEnrollSchema = z.object({
  accessToken: z.string().min(10).optional(),
  factorId: z.string().min(1),
  code: z.string().min(6),
});

export const challengeTotpSchema = z.object({
  accessToken: z.string().min(10).optional(),
  factorId: z.string().min(1),
});

export const verifyTotpChallengeSchema = z.object({
  accessToken: z.string().min(10).optional(),
  factorId: z.string().min(1),
  challengeId: z.string().min(1),
  code: z.string().min(6),
});

export const listFactorsSchema = z.object({
  accessToken: z.string().min(10).optional(),
});

export const unenrollFactorSchema = z.object({
  accessToken: z.string().min(10).optional(),
  factorId: z.string().min(1),
});
