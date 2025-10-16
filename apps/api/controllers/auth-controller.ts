import { Request, Response } from "express";
import { AuthService } from "@/services/auth-service";
import {
  setAuthCookiesFromSession,
  clearAuthCookies,
  readAuthCookies
} from "@/middlewares/token-cookie";

const COOKIE_DOMAIN = process.env.AUTH_COOKIE_DOMAIN || undefined;

function handleError(res: Response, e: any) {
  const status = e?.status || 500;
  const payload: any = { ok: false, error: e?.message || "Internal Server Error" };
  if (e?.details) payload.details = e.details;
  return res.status(status).json(payload);
}

export const AuthController = {
  async register(req: Request, res: Response) {
    try {
      const data = await AuthService.register(req.body);
      return res.status(201).json({ ok: true, ...data });
    } catch (e) { return handleError(res, e); }
  },

  async login(req: Request, res: Response) {
    try {
      const data = await AuthService.login(req.body);
      setAuthCookiesFromSession(res, data.session, COOKIE_DOMAIN);
      return res.status(200).json({ ok: true, ...data });
    } catch (e) { return handleError(res, e); }
  },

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
};
