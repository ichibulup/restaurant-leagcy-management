import { z } from "zod";

export const providerEnum = z.enum(["google", "facebook"]);
export type OAuthProvider = z.infer<typeof providerEnum>;

export const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  redirectTo: z.string().url().optional(), // Next/Expo callback after verify
  metadata: z.record(z.string(), z.unknown()).optional(),
});
export type RegisterInput = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const logoutSchema = z.object({
  accessToken: z.string().min(10).optional(), // optional; we'll still clear cookies
  scope: z.enum(["global", "local"]).optional(),
});
export type LogoutInput = z.infer<typeof logoutSchema>;

export const forgotSchema = z.object({
  email: z.string().email(),
  redirectTo: z.string().url().optional(),
});
export type ForgotInput = z.infer<typeof forgotSchema>;

export const resetSchema = z.object({
  code: z.string().min(6),
  newPassword: z.string().min(6),
});
export type ResetInput = z.infer<typeof resetSchema>;

export const verifyEmailSchema = z.object({
  email: z.string().email(),
  token: z.string().min(6),
  type: z.enum(["email", "recovery", "invite", "email_change"]).default("email"),
});
export type VerifyEmailInput = z.infer<typeof verifyEmailSchema>;

export const startOAuthSchema = z.object({
  provider: providerEnum,
  redirectTo: z.string().url(),
  scopes: z.string().optional(),
  queryParams: z.record(z.string(), z.string()).optional(),
});
export type StartOAuthInput = z.infer<typeof startOAuthSchema>;

export const oauthCallbackSchema = z.object({
  code: z.string().min(6),
});
export type OAuthCallbackInput = z.infer<typeof oauthCallbackSchema>;

export const sessionFromCookiesSchema = z.object({
  accessToken: z.string().min(10).optional(),
  refreshToken: z.string().min(10).optional(),
});
export type SessionFromCookiesInput = z.infer<typeof sessionFromCookiesSchema>;


// import { z } from "zod";
//
// export const providerEnum = z.enum(["google", "facebook"]);
// export type OAuthProvider = z.infer<typeof providerEnum>;
//
// export const registerSchema = z.object({
//   email: z.string().email(),
//   password: z.string().min(6),
//   redirectTo: z.string().url().optional(),
//   // record<string, unknown> an toàn hơn z.any()
//   metadata: z.record(z.string(), z.unknown()).optional(),
// });
// export type RegisterInput = z.infer<typeof registerSchema>;
//
// export const loginSchema = z.object({
//   email: z.string().email(),
//   password: z.string().min(6),
// });
// export type LoginInput = z.infer<typeof loginSchema>;
//
// export const logoutSchema = z.object({
//   accessToken: z.string().min(10).optional(), // có thể không gửi, ta vẫn clear cookie
//   scope: z.enum(["global", "local"]).optional(),
// });
// export type LogoutInput = z.infer<typeof logoutSchema>;
//
// export const forgotSchema = z.object({
//   email: z.string().email(),
//   redirectTo: z.string().url().optional(),
// });
// export type ForgotInput = z.infer<typeof forgotSchema>;
//
// export const resetSchema = z.object({
//   code: z.string().min(6),
//   newPassword: z.string().min(6),
// });
// export type ResetInput = z.infer<typeof resetSchema>;
//
// export const verifyEmailSchema = z.object({
//   email: z.string().email(),
//   token: z.string().min(6),
//   type: z.enum(["email", "recovery", "invite", "email_change"]).default("email"),
// });
// export type VerifyEmailInput = z.infer<typeof verifyEmailSchema>;
//
// export const startOAuthSchema = z.object({
//   provider: providerEnum,
//   redirectTo: z.string().url(),
//   scopes: z.string().optional(),
//   // record<string, string> cho query params
//   queryParams: z.record(z.string(), z.string()).optional(),
// });
// export type StartOAuthInput = z.infer<typeof startOAuthSchema>;
//
// export const oauthCallbackSchema = z.object({
//   code: z.string().min(6),
// });
// export type OAuthCallbackInput = z.infer<typeof oauthCallbackSchema>;
