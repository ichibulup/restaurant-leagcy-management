// src/db/realtime.ts
import { PrismaClient } from '@prisma/client';

export async function enableRealtimeForAllPublicTables(prisma: PrismaClient) {
  try {
    // Tạo publication nếu chưa tồn tại
    await prisma.$executeRawUnsafe(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime'
        ) THEN
          CREATE PUBLICATION supabase_realtime;
        END IF;
      END$$;
    `);

    // Thêm mọi bảng vào publication (bỏ qua _prisma_migrations). Nếu đã có thì bỏ qua lỗi duplicate_object.
    await prisma.$executeRawUnsafe(`
      DO $$
      DECLARE r RECORD; sql TEXT;
      BEGIN
        FOR r IN
          SELECT tablename
          FROM pg_tables
          WHERE schemaname = 'public'
            AND tablename NOT IN ('_prisma_migrations')
        LOOP
          sql := format('ALTER PUBLICATION supabase_realtime ADD TABLE public.%I;', r.tablename);
          BEGIN
            EXECUTE sql;
          EXCEPTION WHEN duplicate_object THEN
            -- bảng đã nằm trong publication → bỏ qua
            PERFORM 1;
          END;
        END LOOP;
      END$$;
    `);

    console.log('✅ Realtime enabled for all public tables');
  } catch (err) {
    console.error('❌ enableRealtimeForAllPublicTables failed:', err);
    throw err;
  }
}
