import type { Request, Response, NextFunction } from "express";
import { readAuthCookies, setAuthCookiesFromSession } from "@/middlewares/token-cookie";
import { AuthService } from "@/services/auth-service";

const COOKIE_DOMAIN_MW = process.env.AUTH_COOKIE_DOMAIN || undefined;

export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  const { accessToken, refreshToken } = readAuthCookies(req as any);
  const result = await AuthService.sessionFromCookies({ accessToken, refreshToken });
  if (!result.ok) return res.status(401).json(result);

  // rotate cookies if we refreshed
  setAuthCookiesFromSession(res, result.data.session, COOKIE_DOMAIN_MW);
  (req as any).auth = { user: result.data.user, session: result.data.session };
  return next();
}
