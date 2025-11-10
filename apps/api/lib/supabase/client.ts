import WebSocket from 'ws';
// import dotenv from 'dotenv';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

// Polyfill WebSocket cho Node (bắt buộc để Realtime hoạt động)
(globalThis as any).WebSocket = WebSocket;

// dotenv.config(); // Đã được config ở app/index.ts

const {
  EXPRESS_PUBLIC_SUPABASE_URL,
  EXPRESS_PUBLIC_SUPABASE_ANON_KEY,
} = process.env;

if (!EXPRESS_PUBLIC_SUPABASE_URL || !EXPRESS_PUBLIC_SUPABASE_ANON_KEY) {
  throw new Error('Missing EXPRESS_PUBLIC_SUPABASE_URL or EXPRESS_PUBLIC_SUPABASE_ANON_KEY');
}

// ---- 1) Client mặc định (anon key) ----
export const supabase: SupabaseClient = createClient(
  EXPRESS_PUBLIC_SUPABASE_URL,
  EXPRESS_PUBLIC_SUPABASE_ANON_KEY,
  {
    auth: {
      flowType: 'pkce',            // giữ nguyên cấu hình của bạn
      autoRefreshToken: false,     // server side: tắt
      persistSession: false,
      detectSessionInUrl: false,
    },
    realtime: {
      params: { eventsPerSecond: 20 }, // tuỳ chọn
    },
  }
);

// ---- 2) Tạo client từ access token (không refresh) ----
//  - HTTP dùng Authorization header
//  - Realtime cũng phải biết token ⇒ gọi client.realtime.setAuth(accessToken)
export function makeSupabaseForToken(accessToken?: string): SupabaseClient {
  if (!accessToken) return supabase;

  const client = createClient(
    EXPRESS_PUBLIC_SUPABASE_URL!,
    EXPRESS_PUBLIC_SUPABASE_ANON_KEY!,
    {
      auth: {
        flowType: 'pkce',
        autoRefreshToken: false,
        persistSession: false,
        detectSessionInUrl: false,
      },
      global: { headers: { Authorization: `Bearer ${accessToken}` } },
      realtime: {
        params: { eventsPerSecond: 20 },
      },
    }
  );

  // rất quan trọng: cập nhật token cho kênh Realtime
  try {
    client.realtime.setAuth(accessToken);
  } catch {
    // no-op
  }

  return client;
}

// ---- 3) Tạo client từ access + refresh (tự refresh token & cập nhật realtime) ----
//  - Dùng khi kết nối lâu (subscribe realtime dài hạn)
//  - Supabase-js sẽ tự refresh bằng refresh_token; ta đồng bộ token mới vào realtime
export async function makeSupabaseForSession(
  accessToken: string,
  refreshToken: string
): Promise<SupabaseClient> {
  const client = createClient(
    EXPRESS_PUBLIC_SUPABASE_URL!,
    EXPRESS_PUBLIC_SUPABASE_ANON_KEY!,
    {
      auth: {
        flowType: 'pkce',
        autoRefreshToken: true,    // bật refresh
        persistSession: false,     // không cần lưu vào file; tồn tại trong bộ nhớ tiến trình
        detectSessionInUrl: false,
      },
      realtime: {
        params: { eventsPerSecond: 20 },
      },
    }
  );

  // set phiên làm chuẩn để HTTP + Realtime dùng đúng token ngay từ đầu
  await client.auth.setSession({
    access_token: accessToken,
    refresh_token: refreshToken,
  });

  // đồng bộ token mới (sau khi refresh) cho Realtime
  client.auth.onAuthStateChange((_event, session) => {
    const newAccess = session?.access_token;
    if (newAccess) {
      try {
        client.realtime.setAuth(newAccess);
      } catch {
        // no-op
      }
    }
  });

  return client;
}

/* =========================
   Ví dụ subscribe Realtime
   =========================
   (Gợi ý cách dùng trong code của bạn)

import { makeSupabaseForToken, makeSupabaseForSession } from './supabaseClient';

// 1) Chỉ access token (không refresh):
const sb = makeSupabaseForToken('<user_access_token>');
const ch = sb
  .channel('orders:restaurant-123')
  .on('postgres_changes',
      { event: '*', schema: 'public', table: 'Order', filter: 'restaurantId=eq.restaurant-123' },
      (payload) => { console.log('order change:', payload); })
  .subscribe();

// 2) Access + refresh token (tự refresh):
const sb2 = await makeSupabaseForSession('<access>', '<refresh>');
const ch2 = sb2
  .channel('delivery:restaurant-123')
  .on('postgres_changes',
      { event: '*', schema: 'public', table: 'Delivery', filter: 'restaurantId=eq.restaurant-123' },
      (payload) => { console.log('delivery change:', payload); })
  .subscribe();

*/


// const { EXPRESS_PUBLIC_SUPABASE_URL, EXPRESS_PUBLIC_SUPABASE_ANON_KEY } = process.env;
// if (!EXPRESS_PUBLIC_SUPABASE_URL || !EXPRESS_PUBLIC_SUPABASE_ANON_KEY) {
//   throw new Error("Missing EXPRESS_PUBLIC_SUPABASE_URL or EXPRESS_PUBLIC_SUPABASE_ANON_KEY");
// }
// // console.log(
// //   EXPRESS_PUBLIC_SUPABASE_ANON_KEY,
// //   EXPRESS_PUBLIC_SUPABASE_URL,
// // )
//
// export const supabase = createClient(EXPRESS_PUBLIC_SUPABASE_URL, EXPRESS_PUBLIC_SUPABASE_ANON_KEY, {
//   auth: {
//     flowType: "pkce",          // PKCE cho OAuth + exchangeCodeForSession
//     autoRefreshToken: false,
//     persistSession: false,
//     detectSessionInUrl: false,
//   },
// });
//
// export function makeSupabaseForToken(accessToken?: string): SupabaseClient {
//   if (!accessToken) return supabase;
//   return createClient(EXPRESS_PUBLIC_SUPABASE_URL!, EXPRESS_PUBLIC_SUPABASE_ANON_KEY!, {
//     auth: {
//       flowType: "pkce",
//       autoRefreshToken: false,
//       persistSession: false,
//       detectSessionInUrl: false,
//     },
//     global: { headers: { Authorization: `Bearer ${accessToken}` } },
//   });
// }
