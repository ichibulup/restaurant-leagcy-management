import { createClient, SupabaseClient } from "@supabase/supabase-js";
import dotenv from "dotenv";

dotenv.config();

const { EXPRESS_PUBLIC_SUPABASE_URL, EXPRESS_PUBLIC_SUPABASE_ANON_KEY } = process.env;
if (!EXPRESS_PUBLIC_SUPABASE_URL || !EXPRESS_PUBLIC_SUPABASE_ANON_KEY) {
  throw new Error("Missing EXPRESS_PUBLIC_SUPABASE_URL or EXPRESS_PUBLIC_SUPABASE_ANON_KEY");
}
// console.log(
//   EXPRESS_PUBLIC_SUPABASE_ANON_KEY,
//   EXPRESS_PUBLIC_SUPABASE_URL,
// )

export const supabase = createClient(EXPRESS_PUBLIC_SUPABASE_URL, EXPRESS_PUBLIC_SUPABASE_ANON_KEY, {
  auth: {
    flowType: "pkce",          // PKCE cho OAuth + exchangeCodeForSession
    autoRefreshToken: false,
    persistSession: false,
    detectSessionInUrl: false,
  },
});

export function makeSupabaseForToken(accessToken?: string): SupabaseClient {
  if (!accessToken) return supabase;
  return createClient(EXPRESS_PUBLIC_SUPABASE_URL!, EXPRESS_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: {
      flowType: "pkce",
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false,
    },
    global: { headers: { Authorization: `Bearer ${accessToken}` } },
  });
}
