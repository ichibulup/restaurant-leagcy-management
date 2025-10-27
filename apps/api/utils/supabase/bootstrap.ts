import { PrismaClient } from "@prisma/client";
import { applyRlsAll } from "@/utils/supabase/rls";
import { enableRealtimeForAllPublicTables } from "@/utils/supabase/realtime";

const prisma = new PrismaClient();

export async function bootstrap() {
  try {
    await applyRlsAll(prisma); // bật + policy RLS
    await enableRealtimeForAllPublicTables(prisma); // bật realtime publication
    console.log('🚀 Bootstrap completed');
  } catch (err) {
    console.error('❌ Bootstrap failed:', err);
    // tuỳ chiến lược: có thể process.exit(1) nếu cần bắt buộc setup thành công
  }
}
