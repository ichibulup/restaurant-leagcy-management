import { prisma } from "@/utils/prisma";
import type { User as SupaUser } from "@supabase/supabase-js";
import {
  updateProfileSchema,
  setGlobalRoleSchema,
  addRestaurantRoleSchema,
  removeRestaurantRoleSchema,
  syncFromSupabaseSchema,
  type UpdateProfileInput,
  type SetGlobalRoleInput,
  type AddRestaurantRoleInput,
  type RemoveRestaurantRoleInput,
  type SyncFromSupabaseInput,
} from "@/schemas/user-schema";
import { AuthProvider, UserRole, RestaurantStaffRole } from "@prisma/client";

function mapProvider(p?: string): AuthProvider | null {
  if (!p) return null;
  const v = p.toLowerCase();
  if (v.includes("google")) return "google";
  if (v.includes("facebook")) return "facebook";
  if (v.includes("microsoft") || v === "azure") return "microsoft";
  if (v.includes("apple")) return "apple";
  if (v === "email") return "email";
  if (v === "phone") return "phone";
  return null;
}

export const UserService = {
  /** Upsert User + UserIdentity từ Supabase user (UUID giống nhau) */
  async syncFromSupabase(raw: SupaUser | SyncFromSupabaseInput) {
    try {
      const u = syncFromSupabaseSchema.parse(raw as any);
      const email = u.email ?? u.user_metadata?.email;
      const fullName =
        u.user_metadata?.full_name ||
        u.user_metadata?.name ||
        [u.user_metadata?.first_name, u.user_metadata?.last_name].filter(Boolean).join(" ") ||
        undefined;
      const avatarUrl = u.user_metadata?.avatar_url ?? undefined;
      const emailVerifiedAt = u.email_confirmed_at ? new Date(u.email_confirmed_at) : undefined;

      const dbUser = await prisma.user.upsert({
        where: { id: u.id },
        create: {
          id: u.id,
          email: email ?? `unknown+${u.id}@example.local`,
          fullName,
          avatarUrl,
          emailVerifiedAt,
          role: UserRole.customer,
          status: "active",
          lastSignInAt: new Date(),
          publicMetadata: u.user_metadata ?? {},
          externalAccounts: u.identities ? { identities: u.identities } : undefined,
          hasImage: !!avatarUrl,
          passwordEnabled: (u.app_metadata as any)?.provider === "email",
        },
        update: {
          email: email ?? undefined,
          fullName,
          avatarUrl,
          emailVerifiedAt,
          lastSignInAt: new Date(),
          publicMetadata: u.user_metadata ?? {},
          externalAccounts: u.identities ? { identities: u.identities } : undefined,
          hasImage: !!avatarUrl,
        },
      });

      // identities
      for (const ident of u.identities ?? []) {
        const provider = mapProvider(ident.provider);
        if (!provider) continue;
        const providerUserId =
          ident.id || ident.user_id || ident.identity_data?.sub || undefined;
        if (!providerUserId) continue;

        const identEmail = ident.identity_data?.email ?? email ?? undefined;
        const emailVerified =
          ident.identity_data?.email_verified ??
          (u.email_confirmed_at ? true : undefined);

        await prisma.userIdentity.upsert({
          where: { provider_providerUserId: { provider, providerUserId } },
          create: {
            userId: dbUser.id,
            provider,
            providerUserId,
            email: identEmail,
            emailVerified: emailVerified ?? undefined,
            raw: ident as any,
          },
          update: {
            userId: dbUser.id,
            email: identEmail ?? undefined,
            emailVerified: emailVerified ?? undefined,
            raw: ident as any,
          },
        });
      }

      return dbUser;
    } catch (err) {
      // vẫn throw để controller/service phía trên bắt
      throw err;
    }
  },

  async getById(userId: string) {
    try {
      return await prisma.user.findUnique({ where: { id: userId } });
    } catch (err) {
      throw err;
    }
  },

  async getByEmail(email: string) {
    try {
      return await prisma.user.findUnique({ where: { email } });
    } catch (err) {
      throw err;
    }
  },

  async updateProfile(input: UpdateProfileInput) {
    try {
      const payload = updateProfileSchema.parse(input);
      const { userId, dateOfBirth, firstName, lastName, fullName, avatarUrl, phoneCode, phoneNumber, gender } = payload;
      return await prisma.user.update({
        where: { id: userId },
        data: {
          firstName,
          lastName,
          fullName,
          avatarUrl,
          phoneCode,
          phoneNumber,
          gender,
          publicMetadata: payload.publicMetadata as any,
          dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : undefined,
        },
      });
    } catch (err) {
      throw err;
    }
  },

  async setGlobalRole(input: SetGlobalRoleInput) {
    try {
      const { userId, role } = setGlobalRoleSchema.parse(input);
      return await prisma.user.update({
        where: { id: userId },
        data: { role: role as UserRole },
      });
    } catch (err) {
      throw err;
    }
  },

  async addRestaurantRole(input: AddRestaurantRoleInput) {
    try {
      const { restaurantId, userId, role, hourlyRate } =
        addRestaurantRoleSchema.parse(input);
      return await prisma.restaurantUserRole.upsert({
        where: { restaurantId_userId: { restaurantId, userId } },
        create: {
          restaurantId,
          userId,
          role: role as RestaurantStaffRole,
          hourlyRate: hourlyRate ? (hourlyRate as any) : undefined,
        },
        update: {
          role: role as RestaurantStaffRole,
          hourlyRate: hourlyRate ? (hourlyRate as any) : undefined,
        },
      });
    } catch (err) {
      throw err;
    }
  },

  async removeRestaurantRole(input: RemoveRestaurantRoleInput) {
    try {
      const { restaurantId, userId } = removeRestaurantRoleSchema.parse(input);
      return await prisma.restaurantUserRole.delete({
        where: { restaurantId_userId: { restaurantId, userId } },
      });
    } catch (err) {
      throw err;
    }
  },

  // ===== Authorization helpers =====
  async hasGlobalRole(userId: string, allowed: UserRole[]) {
    try {
      const u = await prisma.user.findUnique({
        where: { id: userId },
        select: { role: true },
      });
      return !!u && allowed.includes(u.role);
    } catch (err) {
      throw err;
    }
  },

  async hasRestaurantRole(
    userId: string,
    restaurantId: string,
    allowed: RestaurantStaffRole[]
  ) {
    try {
      const m = await prisma.restaurantUserRole.findUnique({
        where: { restaurantId_userId: { restaurantId, userId } },
        select: { role: true },
      });
      return !!m && allowed.includes(m.role);
    } catch (err) {
      throw err;
    }
  },
};
