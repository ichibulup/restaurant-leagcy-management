import type { Request, Response } from "express";

const isProd = process.env.NODE_ENV === "production";

// Tên cookie phong cách Clerk
export const ACCESS_COOKIE = "access_token" // "__session";   // access token
export const REFRESH_COOKIE = "refresh_token" // "__refresh";  // refresh token

export type Session = {
  access_token?: string;
  refresh_token?: string;
  expires_in?: number;   // seconds (preferred)
  expires_at?: number;   // epoch seconds (optional)
};

type SetCookieOpts = {
  maxAge?: number;
  domain?: string;
  path?: string;
  sameSite?: "lax" | "strict" | "none";
  secure?: boolean;
  httpOnly?: boolean;
};

function setCookie(
  res: Response,
  name: string,
  value: string,
  opts: SetCookieOpts = {}
) {
  const {
    maxAge,
    domain,
    path = "/",
    sameSite = isProd ? "none" : "lax",
    secure = isProd, // cần HTTPS khi sameSite=none
    httpOnly = true,
  } = opts;

  res.cookie(name, value, {
    maxAge,
    domain,
    path,
    sameSite,
    secure,
    httpOnly,
  });
}

function msForAccess(
  session: Session
): number {
  if (session.expires_in && Number.isFinite(session.expires_in)) {
    // subtract small safety window (120s)
    return Math.max(0, (session.expires_in - 120) * 1000);
  }
  if (session.expires_at) {
    const ms = session.expires_at * 1000 - Date.now() - 120_000;
    return Math.max(0, ms);
  }
  // fallback 55m
  return 55 * 60 * 1000;
}

export function setAuthCookiesFromSession(
  res: Response,
  session: Session,
  cookieDomain?: string
) {
  const access = session?.access_token;
  const refresh = session?.refresh_token;

  if (access) setCookie(res, ACCESS_COOKIE, access, { maxAge: msForAccess(session), domain: cookieDomain });
  if (refresh) setCookie(res, REFRESH_COOKIE, refresh, { maxAge: 30 * 24 * 60 * 60 * 1000, domain: cookieDomain });
}

export function setAuthCookiesFromTokens(
  res: Response,
  accessToken: string,
  refreshToken: string,
  cookieDomain?: string
) {
  // Access token: 7 days
  setCookie(res, ACCESS_COOKIE, accessToken, {
    maxAge: 7 * 24 * 60 * 60 * 1000,
    domain: cookieDomain
  });

  // Refresh token: 30 days
  setCookie(res, REFRESH_COOKIE, refreshToken, {
    maxAge: 30 * 24 * 60 * 60 * 1000,
    domain: cookieDomain
  });
}

// export function setAuthCookies(res: Response, session: any, cookieDomain?: string) {
//   const access = session?.access_token;
//   const refresh = session?.refresh_token;
//
//   // Access token thường ngắn hạn (ví dụ 1h)
//   if (access) {
//     // 58 phút
//     setCookie(res, ACCESS_COOKIE, access, { maxAge: 58 * 60 * 1000, domain: cookieDomain });
//   }
//
//   if (refresh) {
//     // 30 ngày
//     setCookie(res, REFRESH_COOKIE, refresh, { maxAge: 30 * 24 * 60 * 60 * 1000, domain: cookieDomain });
//   }
// }

export function clearAuthCookies(
  res: Response,
  cookieDomain?: string,
  req?: Request
) {
  // Clear Express auth cookies
  res.clearCookie(ACCESS_COOKIE, {
    path: "/",
    domain: cookieDomain
  });
  res.clearCookie(REFRESH_COOKIE, {
    path: "/",
    domain: cookieDomain
  });
  
  // Clear ALL Supabase cookies dynamically
  // Supabase uses pattern: sb-{project-ref}-auth-token.{index}
  if (req && (req as any).cookies) {
    const cookies = (req as any).cookies;
    Object.keys(cookies).forEach(cookieName => {
      // Clear any cookie starting with 'sb-' (Supabase cookies)
      if (cookieName.startsWith('sb-')) {
        res.clearCookie(cookieName, {
          path: "/",
          domain: cookieDomain
        });
        console.log(`🧹 Cleared Supabase cookie: ${cookieName}`);
      }
    });
  }
}

export function readAuthCookies(req: Request) {
  const accessToken = (req as any).cookies?.[ACCESS_COOKIE] as string | undefined;
  const refreshToken = (req as any).cookies?.[REFRESH_COOKIE] as string | undefined;
  return { accessToken, refreshToken };
}
