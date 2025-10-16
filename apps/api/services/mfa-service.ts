import {
  enrollTotpSchema, verifyTotpEnrollSchema,
  challengeTotpSchema, verifyTotpChallengeSchema,
  listFactorsSchema, unenrollFactorSchema
} from "@/schemas/mfa-schema";
import { makeSupabaseForToken } from "@/utils/supabase/client";

function httpError(status: number, message: string, details?: unknown) {
  const e = new Error(message) as any;
  e.status = status;
  if (details) e.details = details;
  return e;
}

export const MfaService = {
  async enrollTotp(input: unknown) {
    try {
      const { accessToken } = enrollTotpSchema.parse(input);
      const c = makeSupabaseForToken(accessToken);
      const { data, error } = await c.auth.mfa.enroll({ factorType: "totp" });
      if (error) throw httpError(400, error.message);
      return { factorId: data.id, uri: data.totp.uri, secret: data.totp.secret };
    } catch (e) {
      if ((e as any).name === "ZodError") throw httpError(400, "Invalid payload", (e as any).issues);
      throw e;
    }
  },

  async verifyTotpEnroll(input: unknown) {
    try {
      const { accessToken, factorId, code } = verifyTotpEnrollSchema.parse(input);
      const c = makeSupabaseForToken(accessToken);
      // @ts-ignore
      const { error } = await c.auth.mfa.verify({ factorId, code });
      if (error) throw httpError(400, error.message);
      return { verified: true };
    } catch (e) {
      if ((e as any).name === "ZodError") throw httpError(400, "Invalid payload", (e as any).issues);
      throw e;
    }
  },

  async challengeTotp(input: unknown) {
    try {
      const { accessToken, factorId } = challengeTotpSchema.parse(input);
      const c = makeSupabaseForToken(accessToken);
      const { data, error } = await c.auth.mfa.challenge({ factorId });
      if (error) throw httpError(400, error.message);
      return { challengeId: data.id };
    } catch (e) {
      if ((e as any).name === "ZodError") throw httpError(400, "Invalid payload", (e as any).issues);
      throw e;
    }
  },

  async verifyTotpChallenge(input: unknown) {
    try {
      const { accessToken, factorId, challengeId, code } = verifyTotpChallengeSchema.parse(input);
      const c = makeSupabaseForToken(accessToken);
      const { error } = await c.auth.mfa.verify({ factorId, challengeId, code });
      if (error) throw httpError(400, error.message);
      return { authenticated: true };
    } catch (e) {
      if ((e as any).name === "ZodError") throw httpError(400, "Invalid payload", (e as any).issues);
      throw e;
    }
  },

  async listFactors(input: unknown) {
    try {
      const { accessToken } = listFactorsSchema.parse(input);
      const c = makeSupabaseForToken(accessToken);
      const { data, error } = await c.auth.mfa.listFactors();
      if (error) throw httpError(400, error.message);
      return { factors: data.totp ?? [] };
    } catch (e) {
      if ((e as any).name === "ZodError") throw httpError(400, "Invalid payload", (e as any).issues);
      throw e;
    }
  },

  async unenroll(input: unknown) {
    try {
      const { accessToken, factorId } = unenrollFactorSchema.parse(input);
      const c = makeSupabaseForToken(accessToken);
      const { error } = await c.auth.mfa.unenroll({ factorId });
      if (error) throw httpError(400, error.message);
      return { success: true };
    } catch (e) {
      if ((e as any).name === "ZodError") throw httpError(400, "Invalid payload", (e as any).issues);
      throw e;
    }
  },
};
