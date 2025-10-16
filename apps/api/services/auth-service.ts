import {
  RegisterInput,
  LoginInput,
  LogoutInput,
  ForgotInput,
  ResetInput,
  VerifyEmailInput,
  StartOAuthInput,
  OAuthCallbackInput,
  SessionFromCookiesInput,
  sessionFromCookiesSchema,
} from "@/schemas/auth-schema";
import {
  registerSchema, loginSchema, logoutSchema, forgotSchema,
  resetSchema, verifyEmailSchema, startOAuthSchema, oauthCallbackSchema,
} from "@/schemas/auth-schema";
import { makeSupabaseForToken, supabase } from "@/config/supabase/client";

/** Kiểu trả về chuẩn cho service */
// export type ServiceResult<T = unknown> = {
//   status: number;
//   data?: T;
//   error?: { message: string; code?: string; details?: unknown };
// };

// Result type (Clerk-like: controller depends on status + data/error)
type Ok<T> = { ok: true; status: number; data: T };
type Err = { ok: false; status: number; error: { message: string; code?: string; details?: unknown } };
export type ServiceResult<T> = Ok<T> | Err;
const ok = <T>(
  status: number,
  data: T
): Ok<T> => ({
  ok: true,
  status,
  data
});
const err = (
  status: number,
  message: string,
  code?: string,
  details?: unknown
): Err => ({
  ok: false,
  status,
  error: {
    message,
    code,
    details
  }
});

export const AuthService = {
  async register(input: unknown): Promise<ServiceResult<{ userId?: string; needsEmailVerification: boolean }>> {
    const parsed = registerSchema.safeParse(input);
    if (!parsed.success) return err(400, "Invalid payload", "VALIDATION_ERROR", parsed.error.issues);
    const { email, password, redirectTo, metadata } = parsed.data as RegisterInput;

    const { data, error } = await supabase.auth.signUp({
      email, password,
      options: { emailRedirectTo: redirectTo, data: metadata },
    });
    if (error) return err(400, error.message, error.code);

    return ok(201, { userId: data.user?.id, needsEmailVerification: !data.session });
  },

  async login(input: unknown): Promise<ServiceResult<{ user: any; session: any }>> {
    const parsed = loginSchema.safeParse(input);
    if (!parsed.success) return err(400, "Invalid payload", "VALIDATION_ERROR", parsed.error.issues);
    const { email, password } = parsed.data as LoginInput;

    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return err(401, error.message, error.code);

    return ok(200, { user: data.user, session: data.session });
  },

  async logout(input: unknown): Promise<ServiceResult<{ success: true }>> {
    const parsed = logoutSchema.safeParse(input);
    if (!parsed.success) return err(400, "Invalid payload", "VALIDATION_ERROR", parsed.error.issues);
    const { accessToken, scope } = parsed.data as LogoutInput;

    const client = makeSupabaseForToken(accessToken);
    const { error } = await client.auth.signOut({ scope: scope ?? "global" });
    if (error) return err(400, error.message, error.code);

    return ok(200, { success: true });
  },

  async forgotPassword(input: unknown): Promise<ServiceResult<{ sent: true }>> {
    const parsed = forgotSchema.safeParse(input);
    if (!parsed.success) return err(400, "Invalid payload", "VALIDATION_ERROR", parsed.error.issues);
    const { email, redirectTo } = parsed.data as ForgotInput;

    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo });
    if (error) return err(400, error.message, error.code);
    return ok(200, { sent: true });
  },

  async resetPassword(input: unknown): Promise<ServiceResult<{ user: any }>> {
    const parsed = resetSchema.safeParse(input);
    if (!parsed.success) return err(400, "Invalid payload", "VALIDATION_ERROR", parsed.error.issues);
    const { code, newPassword } = parsed.data as ResetInput;

    const ex = await supabase.auth.exchangeCodeForSession(code);
    if (ex.error) return err(400, ex.error.message, ex.error.code);

    const upd = await supabase.auth.updateUser({ password: newPassword });
    if (upd.error) return err(400, upd.error.message, upd.error.code);

    return ok(200, { user: upd.data.user });
  },

  async verifyEmail(input: unknown): Promise<ServiceResult<{ user: any; session: any | null }>> {
    const parsed = verifyEmailSchema.safeParse(input);
    if (!parsed.success) return err(400, "Invalid payload", "VALIDATION_ERROR", parsed.error.issues);
    const { email, token, type } = parsed.data as VerifyEmailInput;

    const { data, error } = await supabase.auth.verifyOtp({ email, token, type });
    if (error) return err(400, error.message, error.code);

    return ok(200, { user: data.user, session: (data as any).session ?? null });
  },

  async startOAuth(input: unknown): Promise<ServiceResult<{ url: string }>> {
    const parsed = startOAuthSchema.safeParse(input);
    if (!parsed.success) return err(400, "Invalid payload", "VALIDATION_ERROR", parsed.error.issues);
    const { provider, redirectTo, scopes, queryParams } = parsed.data as StartOAuthInput;

    const { data, error } = await supabase.auth.signInWithOAuth({
      provider, options: { redirectTo, scopes, queryParams },
    });
    if (error) return err(400, error.message, error.code);

    const url = (data as any)?.url;
    if (!url) return err(500, "OAuth URL not generated");
    return ok(200, { url });
  },

  async oauthCallback(input: unknown): Promise<ServiceResult<{ user: any; session: any }>> {
    const parsed = oauthCallbackSchema.safeParse(input);
    if (!parsed.success) return err(400, "Invalid payload", "VALIDATION_ERROR", parsed.error.issues);
    const { code } = parsed.data as OAuthCallbackInput;

    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) return err(400, error.message, error.code);

    return ok(200, { user: data.user, session: data.session });
  },

  /** Clerk-like: read cookies, try access → refresh if needed, return session */
  async sessionFromCookies(input: unknown): Promise<ServiceResult<{ user: any; session: any }>> {
    const parsed = sessionFromCookiesSchema.safeParse(input);
    if (!parsed.success) return err(400, "Invalid payload", "VALIDATION_ERROR", parsed.error.issues);
    const { accessToken, refreshToken } = parsed.data as SessionFromCookiesInput;

    // 1) have access token? try to get user
    if (accessToken) {
      const c = makeSupabaseForToken(accessToken);
      const me = await c.auth.getUser();
      if (!me.error && me.data?.user) {
        // we don't have refresh here; return session-like with only access
        return ok(200, { user: me.data.user, session: { access_token: accessToken } });
      }
    }

    // 2) try refresh if refreshToken exists
    if (refreshToken) {
      const r = await supabase.auth.refreshSession({ refresh_token: refreshToken });
      if (!r.error && r.data?.session) {
        const { session, user } = r.data;
        return ok(200, { user, session });
      }
      // fallthrough to error
    }

    return err(401, "Unauthorized");
  },
};


// export const AuthService = {
//   async register(input: unknown): Promise<ServiceResult<{ userId?: string; needsEmailVerification: boolean }>> {
//     const parsed = registerSchema.safeParse(input);
//     if (!parsed.success) return err(400, "Invalid payload", "VALIDATION_ERROR", parsed.error.issues);
//
//     const { email, password, redirectTo, metadata } = parsed.data as RegisterInput;
//
//     const { data, error } = await supabase.auth.signUp({
//       email, password, options: { emailRedirectTo: redirectTo, data: metadata },
//     });
//     if (error) return err(400, error.message, error.code);
//
//     return ok(201, { userId: data.user?.id, needsEmailVerification: !data.session });
//   },
//
//   async login(input: unknown): Promise<ServiceResult<{ user: any; session: any }>> {
//     const parsed = loginSchema.safeParse(input);
//     if (!parsed.success) return err(400, "Invalid payload", "VALIDATION_ERROR", parsed.error.issues);
//
//     const { email, password } = parsed.data as LoginInput;
//     const { data, error } = await supabase.auth.signInWithPassword({ email, password });
//     if (error) return err(401, error.message, error.code);
//
//     return ok(200, { user: data.user, session: data.session });
//   },
//
//   async logout(input: unknown): Promise<ServiceResult<{ success: true }>> {
//     const parsed = logoutSchema.safeParse(input);
//     if (!parsed.success) return err(400, "Invalid payload", "VALIDATION_ERROR", parsed.error.issues);
//
//     const { accessToken, scope } = parsed.data as LogoutInput;
//
//     // Nếu có accessToken từ client → tạo client theo token để signOut
//     const client = makeSupabaseForToken(accessToken);
//     const { error } = await client.auth.signOut({ scope: scope ?? "global" });
//     // Ghi chú: nếu không có session trong client server-side, signOut có thể không thu hồi;
//     // ta vẫn coi là thành công ở phía server sau khi clear cookies.
//     if (error) return err(400, error.message, error.code);
//
//     return ok(200, { success: true });
//   },
//
//   async forgotPassword(input: unknown): Promise<ServiceResult<{ sent: true }>> {
//     const parsed = forgotSchema.safeParse(input);
//     if (!parsed.success) return err(400, "Invalid payload", "VALIDATION_ERROR", parsed.error.issues);
//
//     const { email, redirectTo } = parsed.data as ForgotInput;
//     const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo });
//     if (error) return err(400, error.message, error.code);
//
//     return ok(200, { sent: true });
//   },
//
//   async resetPassword(input: unknown): Promise<ServiceResult<{ user: any }>> {
//     const parsed = resetSchema.safeParse(input);
//     if (!parsed.success) return err(400, "Invalid payload", "VALIDATION_ERROR", parsed.error.issues);
//
//     const { code, newPassword } = parsed.data as ResetInput;
//
//     const ex = await supabase.auth.exchangeCodeForSession(code);
//     if (ex.error) return err(400, ex.error.message, ex.error.code);
//
//     const upd = await supabase.auth.updateUser({ password: newPassword });
//     if (upd.error) return err(400, upd.error.message, upd.error.code);
//
//     return ok(200, { user: upd.data.user });
//   },
//
//   async verifyEmail(input: unknown): Promise<ServiceResult<{ user: any; session: any | null }>> {
//     const parsed = verifyEmailSchema.safeParse(input);
//     if (!parsed.success) return err(400, "Invalid payload", "VALIDATION_ERROR", parsed.error.issues);
//
//     const { email, token, type } = parsed.data as VerifyEmailInput;
//     const { data, error } = await supabase.auth.verifyOtp({ email, token, type });
//     if (error) return err(400, error.message, error.code);
//
//     return ok(200, { user: data.user, session: (data as any).session ?? null });
//   },
//
//   async startOAuth(input: unknown): Promise<ServiceResult<{ url: string }>> {
//     const parsed = startOAuthSchema.safeParse(input);
//     if (!parsed.success) return err(400, "Invalid payload", "VALIDATION_ERROR", parsed.error.issues);
//
//     const { provider, redirectTo, scopes, queryParams } = parsed.data as StartOAuthInput;
//     const { data, error } = await supabase.auth.signInWithOAuth({
//       provider,
//       options: { redirectTo, scopes, queryParams },
//     });
//     if (error) return err(400, error.message, error.code);
//
//     const url = (data as any)?.url;
//     if (!url) return err(500, "OAuth URL not generated");
//     return ok(200, { url });
//   },
//
//   async oauthCallback(input: unknown): Promise<ServiceResult<{ user: any; session: any }>> {
//     const parsed = oauthCallbackSchema.safeParse(input);
//     if (!parsed.success) return err(400, "Invalid payload", "VALIDATION_ERROR", parsed.error.issues);
//
//     const { code } = parsed.data as OAuthCallbackInput;
//     const { data, error } = await supabase.auth.exchangeCodeForSession(code);
//     if (error) return err(400, error.message, error.code);
//
//     return ok(200, { user: data.user, session: data.session });
//   },
// };

// import { Request, Response } from "express"
// import {
//   createServerClient,
//   parseCookieHeader
// } from "@supabase/supabase-js"
//
// export async function authGoogleProviderCallback(
//   req: Request,
//   res: Response
// ) {
//   const code = req.query.code
//   const next = req.query.next ?? "/"
//   if (code) {
//     const supabase = createServerClient(
//       process.env.SUPABASE_URL,
//       process.env.SUPABASE_PUBLISHABLE_KEY, {
//         cookies: {
//           getAll() {
//             return parseCookieHeader(context.req.headers.cookie ?? '')
//           },
//           setAll(cookiesToSet) {
//             cookiesToSet.forEach(({ name, value, options }) =>
//               context.res.appendHeader('Set-Cookie', serializeCookieHeader(name, value, options))
//             )
//           },
//         },
//       })
//     await supabase.auth.exchangeCodeForSession(code)
//   }
//   res.redirect(303, `/${next.slice(1)}`)
// }
