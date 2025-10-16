import { Request, Response } from "express";
import { AuthService } from "@/services/auth-service";
import {
  setAuthCookiesFromSession,
  clearAuthCookies,
  readAuthCookies
} from "@/middlewares/token-cookie";

const COOKIE_DOMAIN = process.env.AUTH_COOKIE_DOMAIN || undefined; // e.g. .yourdomain.com

export const AuthController = {
  async register(req: Request, res: Response) {
    const result = await AuthService.register(req.body);
    return res.status(result.status).json(result);
  },

  async login(req: Request, res: Response) {
    const result = await AuthService.login(req.body);
    if (result.ok) setAuthCookiesFromSession(res, result.data.session, COOKIE_DOMAIN);
    return res.status(result.status).json(result);
  },

  async logout(req: Request, res: Response) {
    const result = await AuthService.logout(req.body);
    clearAuthCookies(res, COOKIE_DOMAIN); // always clear like Clerk
    return res.status(result.status).json(result);
  },

  async forgotPassword(req: Request, res: Response) {
    const result = await AuthService.forgotPassword(req.body);
    return res.status(result.status).json(result);
  },

  async resetPassword(req: Request, res: Response) {
    const result = await AuthService.resetPassword(req.body);
    clearAuthCookies(res, COOKIE_DOMAIN);
    return res.status(result.status).json(result);
  },

  async verifyEmail(req: Request, res: Response) {
    const result = await AuthService.verifyEmail(req.body);
    if (result.ok && result.data.session) setAuthCookiesFromSession(res, result.data.session, COOKIE_DOMAIN);
    return res.status(result.status).json(result);
  },

  async startOAuth(req: Request, res: Response) {
    const payload = { provider: req.params.provider, ...(req.method === "GET" ? req.query : req.body) };
    const result = await AuthService.startOAuth(payload);
    return res.status(result.status).json(result);
  },

  async oauthCallback(req: Request, res: Response) {
    const result = await AuthService.oauthCallback({ code: req.query.code });
    if (result.ok) setAuthCookiesFromSession(res, result.data.session, COOKIE_DOMAIN);
    return res.status(result.status).json(result);
  },

  /** Clerk-like session endpoint: reads cookies → returns (and rotates if refresh) */
  async session(req: Request, res: Response) {
    const { accessToken, refreshToken } = readAuthCookies(req as any);
    const result = await AuthService.sessionFromCookies({ accessToken, refreshToken });
    if (result.ok) setAuthCookiesFromSession(res, result.data.session, COOKIE_DOMAIN); // rotate access cookie if refreshed
    return res.status(result.status).json(result);
  },
};


/** Domain cookie tuỳ môi trường (vd .yourdomain.com) */
// const COOKIE_DOMAIN = process.env.AUTH_COOKIE_DOMAIN || undefined;
//
// export const AuthController = {
//   // chỉ gọi service + set/clear cookie; không validate/DB
//   async register(req: Request, res: Response) {
//     const result = await AuthService.register(req.body);
//     return res.status(result.status).json(result);
//   },
//
//   async login(req: Request, res: Response) {
//     const result = await AuthService.login(req.body);
//     if (result.ok) {
//       setAuthCookies(res, result.data.session, COOKIE_DOMAIN);
//     }
//     return res.status(result.status).json(result);
//   },
//
//   async logout(req: Request, res: Response) {
//     const result = await AuthService.logout(req.body);
//     // Clear cookie dù signOut thành công hay không
//     clearAuthCookies(res, COOKIE_DOMAIN);
//     return res.status(result.status).json(result);
//   },
//
//   async forgotPassword(req: Request, res: Response) {
//     const result = await AuthService.forgotPassword(req.body);
//     return res.status(result.status).json(result);
//   },
//
//   async resetPassword(req: Request, res: Response) {
//     const result = await AuthService.resetPassword(req.body);
//     // Sau reset thường không có session mới → tuỳ bạn có muốn clear cookie không
//     clearAuthCookies(res, COOKIE_DOMAIN);
//     return res.status(result.status).json(result);
//   },
//
//   async verifyEmail(req: Request, res: Response) {
//     const result = await AuthService.verifyEmail(req.body);
//     if (result.ok && result.data.session) {
//       // một số flow verifyOtp có trả session
//       setAuthCookies(res, result.data.session, COOKIE_DOMAIN);
//     }
//     return res.status(result.status).json(result);
//   },
//
//   async startOAuth(req: Request, res: Response) {
//     // Controller chỉ pass-through query/body + provider param
//     const payload = {
//       provider: req.params.provider,
//       ...(req.method === "GET" ? req.query : req.body),
//     };
//     const result = await AuthService.startOAuth(payload);
//     return res.status(result.status).json(result);
//   },
//
//   async oauthCallback(req: Request, res: Response) {
//     const result = await AuthService.oauthCallback({ code: req.query.code });
//     if (result.ok) {
//       setAuthCookies(res, result.data.session, COOKIE_DOMAIN);
//     }
//     return res.status(result.status).json(result);
//   },
// };
