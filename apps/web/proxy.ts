import { createServerClient } from '@supabase/ssr'
import { type NextRequest, NextResponse } from 'next/server'
import {
  PROTECTED_ROUTES,
  PUBLIC_ROUTES,
  ROLE_ROUTES,
  ROLE_DEFAULT_PATHS,
} from '@/constants/constants'

// Helper function to check if path matches allowed routes
function hasAccess(userRole: string, pathname: string): boolean {
  // Master has access to everything
  if (userRole === 'master') {
    return true
  }

  // Check if it's a protected route (all authenticated users can access)
  const isProtected = PROTECTED_ROUTES.some(route => pathname.startsWith(route))
  if (isProtected) {
    return true
  }

  // Check role-specific routes
  const allowedRoutes = ROLE_ROUTES[userRole] || []

  // If no routes defined, deny access
  if (allowedRoutes.length === 0) {
    return false
  }

  // Check if pathname starts with any allowed route
  return allowedRoutes.some(route => {
    if (route === '*') return true
    return pathname.startsWith(route)
  })
}

// Helper function to check if route is public
function isPublicRoute(pathname: string): boolean {
  return PUBLIC_ROUTES.some(route => pathname.startsWith(route))
}

// Helper function to get default redirect path based on role
function getDefaultPath(userRole: string): string {
  return ROLE_DEFAULT_PATHS[userRole] || '/dashboard'
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  let supabaseResponse = NextResponse.next({
    request,
  })

  // Create Supabase client
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_OR_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // Get user session
  const {
    data: { user },
  } = await supabase.auth.getUser()

  // Step 1: Check if route is public
  if (isPublicRoute(pathname)) {
    return supabaseResponse
  }

  // Step 2: Check authentication
  if (!user) {
    // No user, redirect to sign-in
    const signInUrl = new URL('/sign-in', request.url)
    signInUrl.searchParams.set('from', pathname)
    const redirectResponse = NextResponse.redirect(signInUrl)
    
    // Preserve Supabase cookies
    supabaseResponse.cookies.getAll().forEach(cookie => {
      redirectResponse.cookies.set(cookie.name, cookie.value)
    })
    
    return redirectResponse
  }

  // Step 3: Extract user role from app_metadata
  const userRole = user.app_metadata?.userRole || user.user_metadata?.role || 'customer'

  // Step 4: Check role-based access
  if (!hasAccess(userRole, pathname)) {
    // Redirect to appropriate dashboard based on role
    const redirectPath = getDefaultPath(userRole)
    const redirectResponse = NextResponse.redirect(new URL(redirectPath, request.url))
    
    // Copy Supabase cookies to redirect response
    supabaseResponse.cookies.getAll().forEach(cookie => {
      redirectResponse.cookies.set(cookie.name, cookie.value)
    })
    
    return redirectResponse
  }

  // Step 5: User has access, create final response
  const finalResponse = NextResponse.next({
    request,
  })

  // Copy Supabase cookies
  supabaseResponse.cookies.getAll().forEach(cookie => {
    finalResponse.cookies.set(cookie.name, cookie.value)
  })

  // Add user info to headers for server components
  finalResponse.headers.set('x-user-role', userRole)
  finalResponse.headers.set('x-user-id', user.id)

  return finalResponse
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


// import { updateSession } from '@/lib/supabase/middleware'
// import { type NextRequest, NextResponse } from 'next/server'
// import {
//   PROTECTED_ROUTES,
//   PUBLIC_ROUTES,
//   ROLE_ROUTES,
//   ROLE_DEFAULT_PATHS,
// } from '@/constants/constants';
// import { extractUserRole, isTokenExpired } from '@/lib/jwt';
//
// // Helper function to check if path matches allowed routes
// function hasAccess(userRole: string, pathname: string): boolean {
//   // Master có quyền truy cập tất cả
//   if (userRole === 'master') {
//     return true;
//   }
//
//   // Check if it's a protected route (all authenticated users can access)
//   const isProtected = PROTECTED_ROUTES.some(route => pathname.startsWith(route));
//   if (isProtected) {
//     return true;
//   }
//
//   // Check role-specific routes
//   const allowedRoutes = ROLE_ROUTES[userRole] || [];
//
//   // Nếu không có route nào được định nghĩa, deny access
//   if (allowedRoutes.length === 0) {
//     return false;
//   }
//
//   // Check if pathname starts with any allowed route
//   return allowedRoutes.some(route => {
//     if (route === '*') return true;
//     return pathname.startsWith(route);
//   });
// }
//
// // Helper function to check if route is public
// function isPublicRoute(pathname: string): boolean {
//   return PUBLIC_ROUTES.some(route => pathname.startsWith(route));
// }
//
// // Helper function to get default redirect path based on role
// function getDefaultPath(userRole: string): string {
//   return ROLE_DEFAULT_PATHS[userRole] || '/dashboard';
// }
//
// export async function proxy(request: NextRequest) {
//   const { pathname } = request.nextUrl;
//
//   // Step 1: Update Supabase session first
//   const supabaseResponse = await updateSession(request);
//
//   // Step 2: Check if route is public
//   if (isPublicRoute(pathname)) {
//     return supabaseResponse;
//   }
//
//   // Step 3: Check authentication and extract role from JWT token
//   const accessToken = request.cookies.get('access_token');
//
//   if (!accessToken) {
//     // No access token, redirect to sign-in
//     const signInUrl = new URL('/sign-in', request.url);
//     signInUrl.searchParams.set('from', pathname);
//     return NextResponse.redirect(signInUrl);
//   }
//
//   try {
//     // Check if token is expired
//     if (isTokenExpired(accessToken.value)) {
//       const signInUrl = new URL('/sign-in', request.url);
//       signInUrl.searchParams.set('from', pathname);
//       return NextResponse.redirect(signInUrl);
//     }
//
//     // Extract userRole directly from JWT token (no API call needed!)
//     const userRole = extractUserRole(accessToken.value);
//
//     if (!userRole) {
//       // Token doesn't have userRole - user needs to login again to sync
//       const signInUrl = new URL('/sign-in', request.url);
//       signInUrl.searchParams.set('from', pathname);
//       signInUrl.searchParams.set('reason', 'sync_required');
//       return NextResponse.redirect(signInUrl);
//     }
//
//     // Step 4: Check role-based access
//     if (!hasAccess(userRole, pathname)) {
//       // Redirect to appropriate dashboard based on role
//       const redirectPath = getDefaultPath(userRole);
//       const redirectResponse = NextResponse.redirect(new URL(redirectPath, request.url));
//       // Copy Supabase cookies to redirect response
//       supabaseResponse.cookies.getAll().forEach(cookie => {
//         redirectResponse.cookies.set(cookie.name, cookie.value);
//       });
//       return redirectResponse;
//     }
//
//     // Step 5: User has access, create final response
//     const finalResponse = NextResponse.next({
//       request,
//     });
//
//     // Copy Supabase cookies
//     supabaseResponse.cookies.getAll().forEach(cookie => {
//       finalResponse.cookies.set(cookie.name, cookie.value);
//     });
//
//     // Add user info to headers for server components
//     finalResponse.headers.set('x-user-role', userRole);
//
//     return finalResponse;
//   } catch (error) {
//     console.error('Proxy middleware error:', error);
//     // If there's an error, redirect to sign-in but keep Supabase cookies
//     const signInUrl = new URL('/sign-in', request.url);
//     const errorResponse = NextResponse.redirect(signInUrl);
//     supabaseResponse.cookies.getAll().forEach(cookie => {
//       errorResponse.cookies.set(cookie.name, cookie.value);
//     });
//     return errorResponse;
//   }
// }
//
// export const config = {
//   matcher: [
//     /*
//      * Match all request paths except:
//      * - _next/static (static files)
//      * - _next/image (image optimization files)
//      * - favicon.ico (favicon file)
//      * - images - .svg, .png, .jpg, .jpeg, .gif, .webp
//      * Feel free to modify this pattern to include more paths.
//      */
//     '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
//   ],
// }
