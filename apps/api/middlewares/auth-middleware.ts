import type { Request, Response, NextFunction } from "express";
import { readAuthCookies, setAuthCookiesFromSession } from "@/middlewares/token-cookie";
import { AuthService } from "@/services/auth-service";
import { UserRole, RestaurantStaffRole } from "@prisma/client";
import { UserService } from "@/services/user-service";
import { supabaseAdmin } from "@/utils/supabase/admin";

const COOKIE_DOMAIN = process.env.AUTH_COOKIE_DOMAIN || undefined;

export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  try {
    const { accessToken, refreshToken } = readAuthCookies(req as any);
    const data = await AuthService.sessionFromCookies({ accessToken, refreshToken });
    // gắn user/session vào req và rotate cookie nếu cần
    (req as any).auth = { user: data.user, session: data.session };
    setAuthCookiesFromSession(res, data.session, COOKIE_DOMAIN);
    return next();
  } catch (e: any) {
    const status = e?.status || 401;
    return res.status(status).json({ ok: false, error: e?.message || "Unauthorized" });
  }
}

export type WithAuthOptions = {
  /** Yêu cầu global role (optional) */
  role?: UserRole[]; // ví dụ: [UserRole.admin, UserRole.superAdmin]
  /** Yêu cầu role trong restaurant (optional) */
  restaurantRole?: RestaurantStaffRole[];
  /** Tùy biến cách lấy restaurantId từ request */
  selectRestaurantId?: (req: Request) => string | undefined;
};

function pickAccessToken(req: Request): string | undefined {
  const header = req.headers.authorization || req.headers.Authorization;
  const h = typeof header === "string" ? header : undefined;
  if (h?.startsWith("Bearer ")) return h.slice(7);

  // fallback cookie
  const token =
    (req.cookies && (req.cookies["sb-access-token"] || req.cookies["access_token"])) ||
    undefined;
  return token;
}

/** Middleware chính: xác thực Supabase access token, attach req.auth & req.dbUser, kiểm tra quyền nếu truyền options */
export function withAuth(options?: WithAuthOptions) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const accessToken = pickAccessToken(req);
      if (!accessToken) return res.status(401).json({ ok: false, error: "Unauthorized" });

      const { data, error } = await supabaseAdmin.auth.getUser(accessToken);
      if (error || !data?.user) {
        return res.status(401).json({ ok: false, error: "Unauthorized" });
      }

      // Đồng bộ user & identities vào DB
      const dbUser = await UserService.syncFromSupabase(data.user);

      // Gắn vào req giống Clerk
      (req as any).auth = { userId: data.user.id, session: { accessToken }, user: data.user };
      (req as any).userId = data.user.id;
      (req as any).dbUser = dbUser;

      // Kiểm tra global role nếu yêu cầu
      if (options?.role?.length) {
        const allowed = await UserService.hasGlobalRole(dbUser.id, options.role);
        if (!allowed) return res.status(403).json({ ok: false, error: "Forbidden" });
      }

      // Kiểm tra restaurant role nếu yêu cầu
      if (options?.restaurantRole?.length) {
        const getRestaurantId =
          options.selectRestaurantId ??
          ((r: Request) =>
            (r.params as any).restaurantId ||
            (r.query as any).restaurantId ||
            (r.body as any).restaurantId);
        const restaurantId = getRestaurantId(req);
        if (!restaurantId) {
          return res.status(400).json({ ok: false, error: "Missing restaurantId" });
        }
        const allowed = await UserService.hasRestaurantRole(
          dbUser.id,
          restaurantId,
          options.restaurantRole
        );
        if (!allowed) return res.status(403).json({ ok: false, error: "Forbidden" });
      }

      return next();
    } catch (err) {
      return res.status(500).json({ ok: false, error: "Internal Server Error" });
    }
  };
}

// ---------- Next.js middleware (Edge) ----------
// import { NextRequest, NextResponse } from "next/server";
//
// // Cấu hình route public
// const PUBLIC_PATHS = [
//   "/",
//   "/sign-in",
//   "/sign-up",
//   "/auth/callback",
//   "/api/auth/oauth/callback",
//   "/public",
// ];
//
// // Helper: kiểm tra path có phải public không
// function isPublicPath(pathname: string) {
//   return PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(p + "/"));
// }
//
// /**
//  * withAuth:
//  * - Đọc cookie __session / __refresh
//  * - Gọi nội bộ tới API `/api/auth/session` để validate/refresh như Clerk
//  * - Nếu unauthorized: redirect về /sign-in (hoặc trả 401 cho API)
//  */
// export function withAuth(
//   request: NextRequest,
//   opts: { signInPath?: string; apiPrefix?: string } = {}
// ) {
//   const signInPath = opts.signInPath ?? "/sign-in";
//   const apiPrefix = opts.apiPrefix ?? "/api";
//
//   const { pathname } = request.nextUrl;
//   // Cho phép public paths + assets + _next
//   if (
//     isPublicPath(pathname) ||
//     pathname.startsWith("/_next") ||
//     pathname.startsWith("/favicon") ||
//     pathname.match(/\.(js|css|png|jpg|jpeg|svg|ico|woff2?)$/)
//   ) {
//     return NextResponse.next();
//   }
//
//   // Nếu là API route, khi không có cookie thì trả 401
//   const isApi = pathname.startsWith(apiPrefix);
//
//   // Gọi tới endpoint session để xác thực và đồng thời rotate cookie
//   const url = request.nextUrl.clone();
//   url.pathname = "/api/auth/session";
//
//   return fetch(url, {
//     method: "GET",
//     headers: {
//       cookie: request.headers.get("cookie") || "",
//     },
//   })
//     .then(async (r) => {
//       if (r.ok) {
//         // Lấy set-cookie từ response để forward (rotate access)
//         const res = NextResponse.next();
//         const setCookie = r.headers.get("set-cookie");
//         if (setCookie) res.headers.set("set-cookie", setCookie);
//         return res;
//       }
//       if (isApi) {
//         return new NextResponse(JSON.stringify({ ok: false, error: "Unauthorized" }), {
//           status: 401,
//           headers: { "content-type": "application/json" },
//         });
//       }
//       const redirectUrl = request.nextUrl.clone();
//       redirectUrl.pathname = signInPath;
//       redirectUrl.searchParams.set("redirect_url", request.nextUrl.pathname + request.nextUrl.search);
//       return NextResponse.redirect(redirectUrl);
//     })
//     .catch(() => {
//       if (isApi) {
//         return new NextResponse(JSON.stringify({ ok: false, error: "Unauthorized" }), {
//           status: 401,
//           headers: { "content-type": "application/json" },
//         });
//       }
//       const redirectUrl = request.nextUrl.clone();
//       redirectUrl.pathname = signInPath;
//       redirectUrl.searchParams.set("redirect_url", request.nextUrl.pathname + request.nextUrl.search);
//       return NextResponse.redirect(redirectUrl);
//     });
// }
