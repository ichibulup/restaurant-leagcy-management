import { createClient } from '@/lib/supabase/supabase/server'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const state = searchParams.get('state')
  const next = searchParams.get('next') ?? '/dashboard'

  if (code) {
    const supabase = await createClient()
    const { data, error } = await supabase.auth.exchangeCodeForSession(code)

    if (!error && data.session && data.user) {
      // Sync user to Express backend after successful Supabase auth
      try {
        const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8080'

        // Send user data to Express backend for sync
        const response = await fetch(`${apiBaseUrl}/auth/sync-user`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${data.session.access_token}`,
          },
          body: JSON.stringify({
            user: data.user,
            session: data.session,
          }),
        })

        if (response.ok) {
          const result = await response.json()
          // Set cookies for Express backend
          const responseHeaders = new Headers()

          if (result.accessToken) {
            responseHeaders.set('Set-Cookie', `access=${result.accessToken}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${7 * 24 * 60 * 60}`)
          }
          if (result.refreshToken) {
            responseHeaders.set('Set-Cookie', `refresh=${result.refreshToken}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${30 * 24 * 60 * 60}`)
          }

          const forwardedHost = request.headers.get('x-forwarded-host')
          const isLocalEnv = process.env.NODE_ENV === 'development'

          let redirectUrl: string
          if (isLocalEnv) {
            redirectUrl = `${origin}${next}`
          } else if (forwardedHost) {
            redirectUrl = `https://${forwardedHost}${next}`
          } else {
            redirectUrl = `${origin}${next}`
          }

          return NextResponse.redirect(redirectUrl, {
            headers: responseHeaders,
          })
        }
      } catch (error) {
        console.error('Error syncing OAuth user to Express backend:', error)
        // Continue with normal flow even if sync fails
      }

      // Fallback: redirect without Express sync
      const forwardedHost = request.headers.get('x-forwarded-host')
      const isLocalEnv = process.env.NODE_ENV === 'development'
      if (isLocalEnv) {
        return NextResponse.redirect(`${origin}${next}`)
      } else if (forwardedHost) {
        return NextResponse.redirect(`https://${forwardedHost}${next}`)
      } else {
        return NextResponse.redirect(`${origin}${next}`)
      }
    }
  }

  // return the user to an error page with instructions
  return NextResponse.redirect(`${origin}/auth/auth-code-error`)
}
