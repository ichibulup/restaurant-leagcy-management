import { createClient } from "@supabase/supabase-js";

// Use PUBLIC URL (HTTP endpoint) for Supabase client
const ADMIN_URL = process.env.EXPRESS_PUBLIC_SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.EXPRESS_PRIVATE_SUPABASE_SERVICE_ROLE_KEY;

if (!ADMIN_URL || !SERVICE_ROLE_KEY) {
  console.warn("Supabase Admin client not configured (missing URL or SERVICE_ROLE key)");
}

export const supabaseAdmin = ADMIN_URL && SERVICE_ROLE_KEY
  ? createClient(ADMIN_URL, SERVICE_ROLE_KEY, { 
      auth: { 
        autoRefreshToken: false, 
        persistSession: false 
      } 
    })
  : undefined as any;
