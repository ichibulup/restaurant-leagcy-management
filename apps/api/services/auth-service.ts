import {
  sessionFromCookiesSchema,
} from "@/schemas/auth-schema";
import {
  registerSchema, loginSchema, logoutSchema, forgotSchema,
  resetSchema, verifyEmailSchema, startOAuthSchema, oauthCallbackSchema,
} from "@/schemas/auth-schema";
import { makeSupabaseForToken, supabase } from "@/utils/supabase/client";
import { supabaseAdmin } from "@/utils/supabase/admin";
import { UserService } from "@/services/user-service";

function httpError(status: number, message: string, details?: unknown) {
  const e = new Error(message) as any;
  e.status = status;
  if (details) e.details = details;
  return e;
}

export const AuthService = {
  async register(input: unknown) {
    try {
      const { email, password, redirectTo, metadata } = registerSchema.parse(input);
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: redirectTo, data: metadata },
      });
      if (error) throw httpError(400, error.message);

      if (data.user) await UserService.syncFromSupabase(data.user);

      return { userId: data.user?.id, needsEmailVerification: !data.session };
    } catch (e) {
      if ((e as any).name === "ZodError") throw httpError(400, "Invalid payload", (e as any).issues);
      throw e;
    }
  },
  // async register(input: unknown) {
  //   try {
  //     const { email, password, redirectTo, metadata } = registerSchema.parse(input);
  //     const { data, error } = await supabase.auth.signUp({
  //       email, password, options: { emailRedirectTo: redirectTo, data: metadata },
  //     });
  //     if (error) throw httpError(400, error.message);
  //     return { userId: data.user?.id, needsEmailVerification: !data.session };
  //   } catch (e) {
  //     if ((e as any).name === "ZodError") throw httpError(400, "Invalid payload", (e as any).issues);
  //     throw e;
  //   }
  // },

  async login(input: unknown) {
    try {
      const { email, password } = loginSchema.parse(input);
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw httpError(401, error.message);

      if (data.user) await UserService.syncFromSupabase(data.user);

      return { user: data.user, session: data.session };
    } catch (e) {
      if ((e as any).name === "ZodError") throw httpError(400, "Invalid payload", (e as any).issues);
      throw e;
    }
  },
  // async login(input: unknown) {
  //   try {
  //     const { email, password } = loginSchema.parse(input);
  //     const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  //     if (error) throw httpError(401, error.message);
  //     return { user: data.user, session: data.session };
  //   } catch (e) {
  //     if ((e as any).name === "ZodError") throw httpError(400, "Invalid payload", (e as any).issues);
  //     throw e;
  //   }
  // },

  async logout(input: unknown) {
    try {
      const { accessToken, scope } = logoutSchema.parse(input);
      const client = makeSupabaseForToken(accessToken);
      const { error } = await client.auth.signOut({ scope: scope ?? "global" });
      if (error) throw httpError(400, error.message);
      return { success: true };
    } catch (e) {
      if ((e as any).name === "ZodError") throw httpError(400, "Invalid payload", (e as any).issues);
      throw e;
    }
  },

  async forgotPassword(input: unknown) {
    try {
      const { email, redirectTo } = forgotSchema.parse(input);
      const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo });
      if (error) throw httpError(400, error.message);
      return { sent: true };
    } catch (e) {
      if ((e as any).name === "ZodError") throw httpError(400, "Invalid payload", (e as any).issues);
      throw e;
    }
  },

  async resetPassword(input: unknown) {
    try {
      const { code, newPassword } = resetSchema.parse(input);
      const ex = await supabase.auth.exchangeCodeForSession(code);
      if (ex.error) throw httpError(400, ex.error.message);
      const upd = await supabase.auth.updateUser({ password: newPassword });
      if (upd.error) throw httpError(400, upd.error.message);
      return { user: upd.data.user };
    } catch (e) {
      if ((e as any).name === "ZodError") throw httpError(400, "Invalid payload", (e as any).issues);
      throw e;
    }
  },

  async verifyEmail(input: unknown) {
    try {
      const { email, token, type } = verifyEmailSchema.parse(input);
      const { data, error } = await supabase.auth.verifyOtp({ email, token, type });
      if (error) throw httpError(400, error.message);

      if (data.user) await UserService.syncFromSupabase(data.user);

      return { user: data.user, session: (data as any).session ?? null };
    } catch (e) {
      if ((e as any).name === "ZodError") throw httpError(400, "Invalid payload", (e as any).issues);
      throw e;
    }
  },
  // async verifyEmail(input: unknown) {
  //   try {
  //     const { email, token, type } = verifyEmailSchema.parse(input);
  //     const { data, error } = await supabase.auth.verifyOtp({ email, token, type });
  //     if (error) throw httpError(400, error.message);
  //     return { user: data.user, session: (data as any).session ?? null };
  //   } catch (e) {
  //     if ((e as any).name === "ZodError") throw httpError(400, "Invalid payload", (e as any).issues);
  //     throw e;
  //   }
  // },

  async startOAuth(input: unknown) {
    try {
      const { provider, redirectTo, scopes, queryParams } = startOAuthSchema.parse(input);
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider, options: { redirectTo, scopes, queryParams },
      });
      if (error) throw httpError(400, error.message);
      const url = (data as any)?.url;
      if (!url) throw httpError(500, "OAuth URL not generated");
      return { url };
    } catch (e) {
      if ((e as any).name === "ZodError") throw httpError(400, "Invalid payload", (e as any).issues);
      throw e;
    }
  },

  async oauthCallback(input: unknown) {
    try {
      const { code } = oauthCallbackSchema.parse(input);
      const { data, error } = await supabase.auth.exchangeCodeForSession(code);
      if (error) throw httpError(400, error.message);

      if (data.user) await UserService.syncFromSupabase(data.user);

      return { user: data.user, session: data.session };
    } catch (e) {
      if ((e as any).name === "ZodError") throw httpError(400, "Invalid payload", (e as any).issues);
      throw e;
    }
  },
  // async oauthCallback(input: unknown) {
  //   try {
  //     const { code } = oauthCallbackSchema.parse(input);
  //     const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  //     if (error) throw httpError(400, error.message);
  //     return { user: data.user, session: data.session };
  //   } catch (e) {
  //     if ((e as any).name === "ZodError") throw httpError(400, "Invalid payload", (e as any).issues);
  //     throw e;
  //   }
  // },

  async sessionFromCookies(input: unknown) {
    try {
      const { accessToken, refreshToken } = sessionFromCookiesSchema.parse(input);

      if (accessToken) {
        const me = await supabaseAdmin.auth.getUser(accessToken); // admin client
        if (!me.error && me.data?.user) {
          await UserService.syncFromSupabase(me.data.user);
          return { user: me.data.user, session: { access_token: accessToken } };
        }
      }

      if (refreshToken) {
        const r = await supabase.auth.refreshSession({ refresh_token: refreshToken });
        if (!r.error && r.data?.session) {
          if (r.data.user) await UserService.syncFromSupabase(r.data.user);
          return { user: r.data.user, session: r.data.session };
        }
      }

      throw httpError(401, "Unauthorized");
    } catch (e) {
      if ((e as any).name === "ZodError") throw httpError(400, "Invalid payload", (e as any).issues);
      throw e;
    }
  },

  // async sessionFromCookies(input: unknown) {
  //   try {
  //     const { accessToken, refreshToken } = sessionFromCookiesSchema.parse(input);
  //
  //     // 1) thử access token
  //     if (accessToken) {
  //       const c = makeSupabaseForToken(accessToken);
  //       const me = await c.auth.getUser();
  //       if (!me.error && me.data?.user) {
  //         return { user: me.data.user, session: { access_token: accessToken } };
  //       }
  //     }
  //
  //     // 2) thử refresh
  //     if (refreshToken) {
  //       const r = await supabase.auth.refreshSession({ refresh_token: refreshToken });
  //       if (!r.error && r.data?.session) {
  //         return { user: r.data.user, session: r.data.session };
  //       }
  //     }
  //
  //     throw httpError(401, "Unauthorized");
  //   } catch (e) {
  //     if ((e as any).name === "ZodError") throw httpError(400, "Invalid payload", (e as any).issues);
  //     throw e;
  //   }
  // },
};
