// src/db/rls.ts
import { PrismaClient } from '@prisma/client';

const sanitizeIdent = (name: string) => name.replace(/"/g, '""');
const quoteLiteral = (v: string) => `'${v.replace(/'/g, "''")}'`;

/** ENABLE + FORCE RLS cho tất cả bảng trong schema public */
export async function enableRlsForAllTables(prisma: PrismaClient) {
  try {
    await prisma.$executeRawUnsafe(`
      DO $$
      DECLARE r RECORD;
      BEGIN
        FOR r IN
          SELECT tablename
          FROM pg_tables
          WHERE schemaname = 'public'
            AND tablename NOT IN ('_prisma_migrations')
        LOOP
          EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY;', r.tablename);
          EXECUTE format('ALTER TABLE public.%I FORCE ROW LEVEL SECURITY;', r.tablename);
        END LOOP;
      END$$;
    `);
    console.log('✅ RLS enabled + forced for all public tables');
  } catch (err) {
    console.error('❌ enableRlsForAllTables failed:', err);
    throw err;
  }
}

/** Tạo (upsert) policy cho public."User" – id (text) chứa uuid → so sánh auth.uid() = id::uuid */
export async function upsertUserSelfPolicy(prisma: PrismaClient) {
  try {
    await prisma.$executeRawUnsafe(`
      DO $$
      BEGIN
        IF EXISTS (
          SELECT 1 FROM pg_policies
          WHERE schemaname = 'public'
            AND tablename = 'User'
            AND policyname = 'Allow users to manage their own data'
        ) THEN
          EXECUTE 'DROP POLICY "Allow users to manage their own data" ON public."User";';
        END IF;

        EXECUTE '
          CREATE POLICY "Allow users to manage their own data"
          ON public."User"
          FOR ALL
          USING (auth.uid() = (id::uuid))
          WITH CHECK (auth.uid() = (id::uuid))
        ';
      END$$;
    `);
    console.log('✅ Upserted policy for public."User"');
  } catch (err) {
    console.error('❌ upsertUserSelfPolicy failed:', err);
    throw err;
  }
}

/** Tạo (upsert) policy mặc định cho mọi bảng có cột userId (text uuid) */
export async function upsertPoliciesForUserOwnedTables(prisma: PrismaClient) {
  try {
    await prisma.$executeRawUnsafe(`
      DO $$
      DECLARE r RECORD;
      BEGIN
        FOR r IN
          SELECT table_name
          FROM information_schema.columns
          WHERE table_schema = 'public'
            AND column_name = 'userId'
            AND table_name NOT IN ('User', '_prisma_migrations')
        LOOP
          -- drop nếu policy đã tồn tại
          EXECUTE format($f$
            DO $inner$
            BEGIN
              IF EXISTS (
                SELECT 1 FROM pg_policies
                WHERE schemaname = 'public' AND tablename = %L
                  AND policyname = 'User can manage own rows'
              ) THEN
                EXECUTE 'DROP POLICY "User can manage own rows" ON public."%I"';
              END IF;
            END$inner$;
          $f$, r.table_name, r.table_name);

          -- tạo lại policy
          EXECUTE format('
            CREATE POLICY "User can manage own rows"
            ON public.%I
            FOR ALL
            USING (auth.uid() = (userId::uuid))
            WITH CHECK (auth.uid() = (userId::uuid));
          ', r.table_name);
        END LOOP;
      END$$;
    `);
    console.log('✅ Upserted policies for tables with userId');
  } catch (err) {
    console.error('❌ upsertPoliciesForUserOwnedTables failed:', err);
    throw err;
  }
}

/** Tuỳ chọn: policy cho SELECT public-read (ai cũng đọc được) cho một số bảng */
export async function upsertPublicReadPolicies(
  prisma: PrismaClient,
  tables: string[]
) {
  for (const t of tables) {
    const ident = sanitizeIdent(t);
    try {
      await prisma.$executeRawUnsafe(`
        DO $$
        BEGIN
          IF EXISTS (
            SELECT 1 FROM pg_policies
            WHERE schemaname = 'public'
              AND tablename = ${quoteLiteral(t)}
              AND policyname = 'Public can read'
          ) THEN
            EXECUTE 'DROP POLICY "Public can read" ON public."${ident}";';
          END IF;

          EXECUTE '
            CREATE POLICY "Public can read"
            ON public."${ident}"
            FOR SELECT
            USING (true)
          ';
        END$$;
      `);
      console.log(`✅ Public read policy upserted for "${t}"`);
    } catch (err) {
      console.error(`❌ upsertPublicReadPolicies failed for ${t}:`, err);
      throw err;
    }
  }
}

/** Chạy tất cả bước RLS thường dùng */
export async function applyRlsAll(prisma: PrismaClient) {
  try {
    await enableRlsForAllTables(prisma);
    await upsertUserSelfPolicy(prisma);
    await upsertPoliciesForUserOwnedTables(prisma);
    // Một số bảng public-read (tuỳ bạn chỉnh sửa danh sách)
    await upsertPublicReadPolicies(prisma, [
      'Category',
      'Menu',
      'MenuItem',
      'RetailProduct',
      'OptionGroup',
      'Option',
      'DeliveryZone',
      'TaxRate'
    ]);
    console.log('🎉 RLS setup completed');
  } catch (err) {
    console.error('❌ applyRlsAll failed:', err);
    throw err;
  }
}
