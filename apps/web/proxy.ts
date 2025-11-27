import { updateSession } from '@/lib/supabase/middleware'
import { type NextRequest, NextResponse } from 'next/server'
import {
  PROTECTED_ROUTES,
  PUBLIC_ROUTES,
  ROLE_ROUTES,
  ROLE_DEFAULT_PATHS,
} from '@/constants/constants';

// Helper function to check if path matches allowed routes
function hasAccess(userRole: string, pathname: string): boolean {
  // Master có quyền truy cập tất cả
  if (userRole === 'master') {
    return true;
  }

  // Check if it's a protected route (all authenticated users can access)
  const isProtected = PROTECTED_ROUTES.some(route => pathname.startsWith(route));
  if (isProtected) {
    return true;
  }

  // Check role-specific routes
  const allowedRoutes = ROLE_ROUTES[userRole] || [];
  
  // Nếu không có route nào được định nghĩa, deny access
  if (allowedRoutes.length === 0) {
    return false;
  }

  // Check if pathname starts with any allowed route
  return allowedRoutes.some(route => {
    if (route === '*') return true;
    return pathname.startsWith(route);
  });
}

// Helper function to check if route is public
function isPublicRoute(pathname: string): boolean {
  return PUBLIC_ROUTES.some(route => pathname.startsWith(route));
}

// Helper function to get default redirect path based on role
function getDefaultPath(userRole: string): string {
  return ROLE_DEFAULT_PATHS[userRole] || '/dashboard';
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Step 1: Update Supabase session first
  const supabaseResponse = await updateSession(request);

  // Step 2: Check if route is public
  if (isPublicRoute(pathname)) {
    return supabaseResponse;
  }

  // Step 3: Check authentication from Express API
  const accessToken = request.cookies.get('access_token');
  
  if (!accessToken) {
    // No access token, redirect to sign-in
    const signInUrl = new URL('/sign-in', request.url);
    signInUrl.searchParams.set('from', pathname);
    return NextResponse.redirect(signInUrl);
  }

  try {
    // Call Express API to get user info
    const apiUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000';
    const response = await fetch(`${apiUrl}/api/v1/auth/me`, {
      headers: {
        'Cookie': `access_token=${accessToken.value}`,
        'Content-Type': 'application/json',
      },
      credentials: 'include',
    });

    if (!response.ok) {
      // API call failed, redirect to sign-in
      const signInUrl = new URL('/sign-in', request.url);
      return NextResponse.redirect(signInUrl);
    }

    const data = await response.json();
    
    if (!data.authenticated || !data.user) {
      // User not authenticated, redirect to sign-in
      const signInUrl = new URL('/sign-in', request.url);
      return NextResponse.redirect(signInUrl);
    }

    const user = data.user;
    const userRole = user?.userRole || user?.role;

    if (!userRole) {
      // No role found, redirect to sign-in
      const signInUrl = new URL('/sign-in', request.url);
      return NextResponse.redirect(signInUrl);
    }

    // Step 4: Check role-based access
    if (!hasAccess(userRole, pathname)) {
      // Redirect to appropriate dashboard based on role
      const redirectPath = getDefaultPath(userRole);
      const redirectResponse = NextResponse.redirect(new URL(redirectPath, request.url));
      // Copy Supabase cookies to redirect response
      supabaseResponse.cookies.getAll().forEach(cookie => {
        redirectResponse.cookies.set(cookie.name, cookie.value);
      });
      return redirectResponse;
    }

    // Step 5: User has access, create final response
    const finalResponse = NextResponse.next({
      request,
    });
    
    // Copy Supabase cookies
    supabaseResponse.cookies.getAll().forEach(cookie => {
      finalResponse.cookies.set(cookie.name, cookie.value);
    });
    
    // Add user info to headers for server components
    finalResponse.headers.set('x-user-role', userRole);
    finalResponse.headers.set('x-user-id', user.userId || user.id || '');
    
    return finalResponse;
  } catch (error) {
    console.error('Proxy middleware error:', error);
    // If there's an error, redirect to sign-in but keep Supabase cookies
    const signInUrl = new URL('/sign-in', request.url);
    const errorResponse = NextResponse.redirect(signInUrl);
    supabaseResponse.cookies.getAll().forEach(cookie => {
      errorResponse.cookies.set(cookie.name, cookie.value);
    });
    return errorResponse;
  }
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - images - .svg, .png, .jpg, .jpeg, .gif, .webp
     * Feel free to modify this pattern to include more paths.
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
