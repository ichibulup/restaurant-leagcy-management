import 'react-native-url-polyfill/auto'
// import { createServerClient } from '@supabase/ssr'
import { createClient as createSupabaseClient } from '@supabase/supabase-js'

// Server-side Supabase client for API routes (Node.js environment)
// Does NOT use AsyncStorage since it runs in Node.js, not React Native

export function createServer() {
  return createSupabaseClient(
    process.env.EXPO_PUBLIC_SUPABASE_URL!,
    process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!,
    {
      auth: {
        // No storage in server context - sessions come from request headers
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    }
  )
}
