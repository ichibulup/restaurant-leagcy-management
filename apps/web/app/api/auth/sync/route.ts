import { createServer } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import axios from 'axios'

export async function POST(request: Request) {
  try {
    const supabase = await createServer()

    // Get the current user from Supabase Auth
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser()

    if (userError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Get the session to send tokens to backend
    const {
      data: { session },
      error: sessionError,
    } = await supabase.auth.getSession()

    if (sessionError || !session) {
      return NextResponse.json(
        { error: 'No active session' },
        { status: 401 }
      )
    }

    // Call Express API to sync user using axios
    const apiUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8080'
    
    try {
      const syncResponse = await axios.post(
        `${apiUrl}/user/sync`,
        {
          user: user,
          session: session,
        },
        {
          headers: {
            'Content-Type': 'application/json',
          },
          withCredentials: true,
        }
      )

      // Return response with user data
      const response = NextResponse.json({
        success: true,
        message: 'User synced successfully',
        user: syncResponse.data.data?.user,
        dbUser: syncResponse.data.data?.dbUser,
      })

      // Copy cookies from backend response if available
      const setCookieHeader = syncResponse.headers['set-cookie']
      if (setCookieHeader) {
        // Handle both string and array of cookies
        if (Array.isArray(setCookieHeader)) {
          setCookieHeader.forEach(cookie => {
            response.headers.append('set-cookie', cookie)
          })
        } else {
          response.headers.set('set-cookie', setCookieHeader)
        }
      }

      return response
    } catch (syncError: any) {
      console.error('❌ Sync user to backend failed:', syncError)
      
      // Handle axios error
      if (syncError.response) {
        return NextResponse.json(
          { 
            error: syncError.response.data?.message || 'Failed to sync user',
            details: syncError.response.data 
          },
          { status: syncError.response.status }
        )
      }
      
      throw syncError
    }
  } catch (error: any) {
    console.error('❌ Sync user error:', error)
    return NextResponse.json(
      { 
        error: 'Internal server error',
        message: error.message 
      },
      { status: 500 }
    )
  }
}
