import { createClient } from "@supabase/supabase-js";

const { SUPABASE_URL: ADMIN_URL, SUPABASE_SERVICE_ROLE_KEY } = process.env as any;
if (!ADMIN_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.warn("Supabase Admin client not configured (missing SERVICE_ROLE)");
}

export const supabaseAdmin = ADMIN_URL && SUPABASE_SERVICE_ROLE_KEY
  ? createClient(ADMIN_URL, SUPABASE_SERVICE_ROLE_KEY, { auth: { autoRefreshToken: false, persistSession: false } })
  : undefined as any;
