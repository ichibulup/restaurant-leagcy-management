import { Request, Response } from "express";
import {
  Auth as AuthService,
  AuthAdvanced,
} from "@/services/auth";
import {
  checkLoginAttempts,
  recordFailedLogin,
  resetFailedLogins,
  syncFromSupabase
} from "@/services/user";
import {
  setAuthCookiesFromSession,
  setAuthCookiesFromTokens,
  clearAuthCookies,
  readAuthCookies
} from "@/middlewares/token";
import { handleError } from "@/middlewares/error";
import {
  loginSchema,
  registerSchema
} from "@/schemas/auth";
import { User } from "@/services/user";
import { supabase } from "@/utils/supabase/client";
import { httpError } from "@/middlewares/error";

const COOKIE_DOMAIN = process.env.EXPRESS_AUTH_COOKIE_DOMAIN || undefined;

export async function register(
  req: Request,
  res: Response
) {
  try {
    const { email, password, redirectTo, metadata } = registerSchema.parse(req.body);

    console.log('🔐 Registering user with email:', email);
    console.log('📧 Email redirect URL:', redirectTo || `http://localhost:3000/verify-email`);

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: redirectTo || `http://localhost:3000/verify-email`,
        data: metadata
      },
    });

    if (error) {
      console.error('❌ Supabase signup error:', error.message);
      throw httpError(400, error.message);
    }

    console.log('✅ Supabase signup successful');
    console.log('👤 User created:', !!data.user);
    console.log('🔑 Session created:', !!data.session);

    if (data.user) {
      // Sync user với emailNormalized
      const dbUser = await User.syncFromSupabase(data.user);
      await User.updateProfile({
        userId: dbUser.id,
        emailNormalized: email,
      } as any);
    }

    // If user was created but no session (needs email verification), send verification email
    if (data.user && !data.session) {
      console.log('📧 User created but no session - sending verification email');
      try {
        const { error: emailError } = await supabase.auth.resend({
          type: 'signup',
          email,
          options: {
            emailRedirectTo: `http://localhost:3000/verify-email`
          }
        });

        if (emailError) {
          console.error('❌ Failed to send verification email:', emailError.message);
        } else {
          console.log('✅ Verification email sent to:', email);
        }
      } catch (emailErr) {
        console.error('❌ Error sending verification email:', emailErr);
      }
    } else if (data.user && data.session) {
      console.log('✅ User created with session - no email verification needed');
    }

    return { userId: data.user?.id, needsEmailVerification: !data.session };
  } catch (e) {

  }
}

export async function login(
  req: Request,
  res: Response
) {
  try {
    const { identifier, password } = loginSchema.parse(req.body);

    // Check if identifier is email or username
    const isEmail = identifier.includes('@');
    const email = isEmail ? identifier : identifier;

    // Check failed login attempts và account lockout
    await checkLoginAttempts(email);

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      // Record failed login attempt
      await recordFailedLogin(email);
      throw httpError(401, error.message);
    }

    if (data.user) {
      // Sync user và reset failed login attempts in parallel
      await Promise.all([
        syncFromSupabase(data.user),
        resetFailedLogins(data.user.id)
      ]);
    }

    return { user: data.user, session: data.session };
  } catch (e) {

  }
}

export const Auth = {
  // async register(req: Request, res: Response) {
  //   try {
  //     const data = await AuthService.register(req.body);
  //     return res.status(201).json({ ok: true, ...data });
  //   } catch (e) { return handleError(res, e); }
  // },

  // async login(req: Request, res: Response) {
  //   try {
  //     const data = await AuthService.login(req.body);
  //     setAuthCookiesFromSession(res, data.session, COOKIE_DOMAIN);
  //     return res.status(200).json({ ok: true, ...data });
  //   } catch (e) { return handleError(res, e); }
  // },

  async logout(req: Request, res: Response) {
    try {
      const data = await AuthService.logout(req.body);
      clearAuthCookies(res, COOKIE_DOMAIN); // luôn clear như Clerk
      return res.status(200).json({ ok: true, ...data });
    } catch (e) {
      clearAuthCookies(res, COOKIE_DOMAIN);
      return handleError(res, e);
    }
  },

  async forgotPassword(req: Request, res: Response) {
    try {
      const data = await AuthService.forgotPassword(req.body);
      return res.status(200).json({ ok: true, ...data });
    } catch (e) { return handleError(res, e); }
  },

  async resetPassword(req: Request, res: Response) {
    try {
      const data = await AuthService.resetPassword(req.body);
      clearAuthCookies(res, COOKIE_DOMAIN);
      return res.status(200).json({ ok: true, ...data });
    } catch (e) { return handleError(res, e); }
  },

  async verifyEmail(req: Request, res: Response) {
    try {
      const data = await AuthService.verifyEmail(req.body);
      if (data.session) setAuthCookiesFromSession(res, data.session, COOKIE_DOMAIN);
      return res.status(200).json({ ok: true, ...data });
    } catch (e) { return handleError(res, e); }
  },

  async startOAuth(req: Request, res: Response) {
    try {
      const payload = { provider: req.params.provider, ...(req.method === "GET" ? req.query : req.body) };
      const data = await AuthService.startOAuth(payload);
      return res.status(200).json({ ok: true, ...data }); // frontend redirect tới data.url
    } catch (e) { return handleError(res, e); }
  },

  async oauthCallback(req: Request, res: Response) {
    try {
      const data = await AuthService.oauthCallback({ code: req.query.code });
      setAuthCookiesFromSession(res, data.session, COOKIE_DOMAIN);
      return res.status(200).json({ ok: true, ...data });
    } catch (e) { return handleError(res, e); }
  },

  /** Clerk-like: đọc cookies, auto refresh & rotate */
  async session(req: Request, res: Response) {
    try {
      const { accessToken, refreshToken } = readAuthCookies(req as any);
      const data = await AuthService.sessionFromCookies({ accessToken, refreshToken });
      // rotate nếu có session mới
      setAuthCookiesFromSession(res, data.session, COOKIE_DOMAIN);
      return res.status(200).json({ ok: true, ...data });
    } catch (e) { return handleError(res, e); }
  },

  async me(req: Request, res: Response) {
    try {
      // yêu cầu middleware đã gắn req.auth
      const auth = (req as any).auth;
      if (!auth?.user) return res.status(401).json({ ok: false, error: "Unauthorized" });
      return res.status(200).json({ ok: true, user: auth.user });
    } catch (e) { return handleError(res, e); }
  },

  async changePassword(req: Request, res: Response) {
    try {
      const auth = (req as any).auth;
      if (!auth?.user) return res.status(401).json({ ok: false, error: "Unauthorized" });

      const data = await AuthService.changePassword({
        userId: auth.user.id,
        ...req.body
      });
      return res.status(200).json({ ok: true, ...data });
    } catch (e) { return handleError(res, e); }
  },

  async resendVerificationEmail(req: Request, res: Response) {
    try {
      const auth = (req as any).auth;
      if (!auth?.user) return res.status(401).json({ ok: false, error: "Unauthorized" });

      const data = await AuthService.resendVerificationEmail(auth.user.id);
      return res.status(200).json({ ok: true, ...data });
    } catch (e) { return handleError(res, e); }
  },

  async oauthLogin(req: Request, res: Response) {
    try {
      const data = await AuthService.oauthLogin(req.body);
      if (data.session) setAuthCookiesFromSession(res, data.session, COOKIE_DOMAIN);
      return res.status(200).json({ ok: true, ...data });
    } catch (e) { return handleError(res, e); }
  },

  async syncUser(req: Request, res: Response) {
    try {
      const data = await AuthService.syncUser(req.body);
      if (data.accessToken && data.refreshToken) {
        setAuthCookiesFromTokens(res, data.accessToken, data.refreshToken, COOKIE_DOMAIN);
      }
      return res.status(200).json({ ok: true, ...data });
    } catch (e) { return handleError(res, e); }
  },

  async updateProfile(req: Request, res: Response) {
    try {
      const auth = (req as any).auth;
      if (!auth?.user) return res.status(401).json({ ok: false, error: "Unauthorized" });

      const data = await AuthService.updateProfile({
        userId: auth.user.id,
        ...req.body
      });
      return res.status(200).json({ ok: true, ...data });
    } catch (e) { return handleError(res, e); }
  },

  async getUserSessions(req: Request, res: Response) {
    try {
      const auth = (req as any).auth;
      if (!auth?.user) return res.status(401).json({ ok: false, error: "Unauthorized" });

      const data = await AuthService.getUserSessions(auth.user.id);
      return res.status(200).json({ ok: true, sessions: data });
    } catch (e) { return handleError(res, e); }
  },

  async revokeSession(req: Request, res: Response) {
    try {
      const auth = (req as any).auth;
      if (!auth?.user) return res.status(401).json({ ok: false, error: "Unauthorized" });

      const data = await AuthService.revokeSession({
        userId: auth.user.id,
        ...req.body
      });
      return res.status(200).json({ ok: true, ...data });
    } catch (e) { return handleError(res, e); }
  },

  async revokeAllSessions(req: Request, res: Response) {
    try {
      const auth = (req as any).auth;
      if (!auth?.user) return res.status(401).json({ ok: false, error: "Unauthorized" });

      const data = await AuthService.revokeAllSessions(auth.user.id);
      clearAuthCookies(res, COOKIE_DOMAIN);
      return res.status(200).json({ ok: true, ...data });
    } catch (e) { return handleError(res, e); }
  },
};
