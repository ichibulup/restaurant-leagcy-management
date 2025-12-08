import { createClient } from '@/lib/supabase/supabase/server'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const next = searchParams.get('next') ?? '/'

  if (code) {
    const supabase = await createClient()
    const { data, error } = await supabase.auth.exchangeCodeForSession(code)

    if (!error && data.session && data.user) {
      // Sync user to Express backend after successful OAuth
      try {
        const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000'

        const syncResponse = await fetch(`${apiBaseUrl}/api/v1/auth/sync-user`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            user: data.user,
            session: data.session,
          }),
        })

        if (syncResponse.ok) {
          // Create redirect response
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

          const response = NextResponse.redirect(redirectUrl)

          // Copy cookies from Express backend
          const setCookieHeader = syncResponse.headers.get('set-cookie')
          if (setCookieHeader) {
            // Parse and set each cookie
            const cookies = setCookieHeader.split(',').map(c => c.trim())
            cookies.forEach(cookie => {
              response.headers.append('Set-Cookie', cookie)
            })
          }

          return response
        } else {
          console.error('Failed to sync user:', await syncResponse.text())
        }
      } catch (syncError) {
        console.error('Error syncing user to backend:', syncError)
      }

      // Fallback: redirect even if sync fails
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
