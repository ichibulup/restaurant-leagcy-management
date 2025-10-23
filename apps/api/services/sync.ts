// import { prisma } from "@/utils/prisma";
// import type { User as SupaUser, UserIdentity as SupaIdentity } from "@supabase/supabase-js";
// import { UserRole, AuthProvider } from "@prisma/client";
//
// /** Map chuỗi provider của Supabase -> enum Prisma */
// function mapProvider(p?: string): AuthProvider | null {
//   if (!p) return null;
//   const v = p.toLowerCase();
//   if (v.includes("google")) return "google";
//   if (v.includes("facebook")) return "facebook";
//   if (v === "apple") return "apple";
//   if (v === "azure" || v.includes("microsoft")) return "microsoft";
//   if (v === "email") return "email";
//   if (v === "phone") return "phone";
//   return null;
// }
//
// export async function syncUserFromSupabase(user: SupaUser) {
//   // 1) Upsert User (id = Supabase user.id)
//   const email = user.email ?? user.user_metadata?.email ?? undefined;
//   // @ts-ignore
//   const fullName =
//     user.user_metadata?.full_name ??
//     user.user_metadata?.name ??
//     [user.user_metadata?.first_name, user.user_metadata?.last_name].filter(Boolean).join(" ") ||
//     undefined;
//   const avatarUrl = user.user_metadata?.avatar_url ?? undefined;
//   const emailVerifiedAt = user.email_confirmed_at ? new Date(user.email_confirmed_at) : undefined;
//
//   const dbUser = await prisma.user.upsert({
//     where: { id: user.id },
//     create: {
//       id: user.id,
//       email: email ?? `unknown+${user.id}@example.local`,
//       fullName,
//       avatarUrl,
//       emailVerifiedAt,
//       role: UserRole.customer, // mặc định
//       status: "active",
//       lastSignInAt: new Date(),
//       publicMetadata: user.user_metadata ?? {},
//       externalAccounts: user.identities ? { identities: user.identities } : undefined,
//       hasImage: !!avatarUrl,
//       passwordEnabled: !!user.app_metadata?.provider && user.app_metadata.provider === "email",
//       twoFactorEnabled: false,
//       totpEnabled: false,
//       backupCodeEnabled: false,
//     },
//     update: {
//       email: email ?? undefined,
//       fullName,
//       avatarUrl,
//       emailVerifiedAt,
//       lastSignInAt: new Date(),
//       publicMetadata: user.user_metadata ?? {},
//       externalAccounts: user.identities ? { identities: user.identities } : undefined,
//       hasImage: !!avatarUrl,
//     },
//   });
//
//   // 2) Ghi nhận identities (provider mapping)
//   const identities = (user.identities ?? []) as SupaIdentity[];
//   for (const ident of identities) {
//     const provider = mapProvider(ident.provider);
//     if (!provider) continue;
//     const providerUserId = (ident as any).id ?? ident.user_id ?? ident.identity_data?.sub ?? undefined;
//     const identEmail = ident.identity_data?.email ?? email ?? undefined;
//     const emailVerified =
//       (ident.identity_data?.email_verified as boolean | undefined) ??
//       (user.email_confirmed_at ? true : undefined);
//
//     if (!providerUserId) continue;
//
//     await prisma.userIdentity.upsert({
//       where: { provider_providerUserId: { provider, providerUserId } },
//       create: {
//         userId: dbUser.id,
//         provider,
//         providerUserId,
//         email: identEmail,
//         emailVerified,
//         raw: ident as any,
//       },
//       update: {
//         userId: dbUser.id,
//         email: identEmail ?? undefined,
//         emailVerified: emailVerified ?? undefined,
//         raw: ident as any,
//       },
//     });
//   }
//
//   return dbUser;
// }
