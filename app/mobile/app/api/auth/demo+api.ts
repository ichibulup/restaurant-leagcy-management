import { createServer } from '@/lib/supabase/server'
import axios from 'axios'
import pc from 'picocolors'

export async function POST(request: Request) {
  try {
    const supabase = createServer()

    // Get authorization header from request
    const authHeader = request.headers.get('authorization')
    if (!authHeader) {
      return Response.json(
        { error: 'Missing authorization header' },
        { status: 401 }
      )
    }


    // Set the auth header for this request
    const token = authHeader.replace('Bearer ', '')
    
    // Get the current user from Supabase Auth using the token
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser(token)

    if (userError || !user) {
      return Response.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // For server-side, we need to get session from the request or recreate it
    // In API routes, we don't have persistent session storage
    const session = {
      access_token: token,
      user: user,
    }

    // Call Express API to sync user using axios
    const apiUrl = process.env.EXPO_PUBLIC_API_BASE_URL || 'http://localhost:8080'
    
    try {
      const syncResponse = await axios.post(
        `${apiUrl}/user/sync/db-to-auth`,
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
      );

      // Return response with user data
      const response = Response.json({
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
        return Response.json(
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
    return Response.json(
      { 
        error: 'Internal server error',
        message: error.message 
      },
      { status: 500 }
    )
  }
}

// import { supabase } from '@/lib/supabase/rest'
// import axios from 'axios'
//
// export async function POST(request: Request) {
//   try {
//     // const supabase = await createServer()
//
//     // Get the current user from Supabase Auth
//     const {
//       data: { user },
//       error: userError,
//     } = await supabase.auth.getUser()
//
//     if (userError || !user) {
//       return Response.json(
//         { error: 'Unauthorized' },
//         { status: 401 }
//       )
//     }
//
//     // Get the session to send tokens to backend
//     const {
//       data: { session },
//       error: sessionError,
//     } = await supabase.auth.getSession()
//
//     if (sessionError || !session) {
//       return Response.json(
//         { error: 'No active session' },
//         { status: 401 }
//       )
//     }
//
//     // Call Express API to sync user using axios
//     const apiUrl = process.env.EXPO_PUBLIC_API_BASE_URL || 'http://localhost:8080'
//
//     try {
//       const syncResponse = await axios.post(
//         `${apiUrl}/user/sync`,
//         {
//           user: user,
//           session: session,
//         },
//         {
//           headers: {
//             'Content-Type': 'application/json',
//           },
//           withCredentials: true,
//         }
//       )
//
//       // Return response with user data
//       const response = Response.json({
//         success: true,
//         message: 'User synced successfully',
//         user: syncResponse.data.data?.user,
//         dbUser: syncResponse.data.data?.dbUser,
//       })
//
//       // Copy cookies from backend response if available
//       const setCookieHeader = syncResponse.headers['set-cookie']
//       if (setCookieHeader) {
//         // Handle both string and array of cookies
//         if (Array.isArray(setCookieHeader)) {
//           setCookieHeader.forEach(cookie => {
//             response.headers.append('set-cookie', cookie)
//           })
//         } else {
//           response.headers.set('set-cookie', setCookieHeader)
//         }
//       }
//
//       return response
//     } catch (syncError: any) {
//       console.error('❌ Sync user to backend failed:', syncError)
//
//       // Handle axios error
//       if (syncError.response) {
//         return Response.json(
//           {
//             error: syncError.response.data?.message || 'Failed to sync user',
//             details: syncError.response.data
//           },
//           { status: syncError.response.status }
//         )
//       }
//
//       throw syncError
//     }
//   } catch (error: any) {
//     console.error('❌ Sync user error:', error)
//     return Response.json(
//       {
//         error: 'Internal server error',
//         message: error.message
//       },
//       { status: 500 }
//     )
//   }
// }
