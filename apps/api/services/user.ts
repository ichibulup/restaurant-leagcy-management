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
  type SyncFromSupabaseInput, UserStatus,
  type CreateAddress,
  type UpdateAddress,
  type AddressQuery,
  type Address,
} from "@/schemas/user";
import {
  Prisma,
  // PrismaClient,
  AuthProvider,
  UserRole,
  RestaurantStaffRole
} from "@/prisma/generated/client";
import { httpError } from "@/middlewares/error";
import prisma from '@/lib/prisma';

// const prisma = new PrismaClient();

export async function checkLoginAttempts(email: string) {
  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user) return true; // Allow attempt if user doesn't exist (don't reveal)

  // Check if account is locked
  if (user.locked && user.lockoutExpiresInSeconds) {
    const lockoutExpiry = new Date(
      user.updatedAt.getTime() + user.lockoutExpiresInSeconds * 1000
    );
    if (lockoutExpiry > new Date()) {
      throw httpError(423, "Account is locked. Please try again later.");
    } else {
      // Unlock account
      await prisma.user.update({
        where: { id: user.id },
        data: { locked: false, lockoutExpiresInSeconds: null },
      });
    }
  }

  return true;
}

export async function recordFailedLogin(email: string) {
  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user) return;

  // Get failed attempts from metadata
  const metadata = (user.privateMetadata as any) || {};
  const failedAttempts = (metadata.failedLoginAttempts || 0) + 1;
  const maxAttempts = 5;

  if (failedAttempts >= maxAttempts) {
    // Lock account for 30 minutes
    await prisma.user.update({
      where: { id: user.id },
      data: {
        locked: true,
        lockoutExpiresInSeconds: 30 * 60, // 30 minutes
        privateMetadata: {
          ...metadata,
          failedLoginAttempts: 0,
          lastLockoutAt: new Date().toISOString(),
        },
      },
    });
  } else {
    await prisma.user.update({
      where: { id: user.id },
      data: {
        privateMetadata: {
          ...metadata,
          failedAttempts,
          lastFailedAt: new Date().toISOString(),
        },
      },
    });
  }
}

export async function resetFailedLogins(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return;

  const metadata = (user.privateMetadata as any) || {};
  if (metadata.failedLoginAttempts) {
    await prisma.user.update({
      where: { id: userId },
      data: {
        privateMetadata: {
          ...metadata,
          failedLoginAttempts: 0,
        },
      },
    });
  }
}

export async function syncFromSupabase(raw: SupaUser | SyncFromSupabaseInput) {
  try {
    // Validate & normalize input
    const u = syncFromSupabaseSchema.parse(raw);

    const emailRaw: string | undefined =
      u.email ?? (u.user_metadata?.email as string | undefined);
    const safeEmail = (emailRaw ?? `${u.id}@auth.local`).trim();
    const emailNormalized = safeEmail.toLowerCase();

    const fullName =
      (u.user_metadata?.full_name as string | undefined) ||
      (u.user_metadata?.name as string | undefined) ||
      [u.user_metadata?.first_name, u.user_metadata?.last_name]
        .filter(Boolean)
        .join(" ") ||
      undefined;

    const avatarUrl =
      (u.user_metadata?.avatar_url as string | undefined) ?? undefined;

    const emailVerifiedAt =
      u.email_confirmed_at ? new Date(u.email_confirmed_at) : undefined;

    const lastSignInAt =
      u.last_sign_in_at ? new Date(u.last_sign_in_at) : new Date();

    const lastProvider = mapProvider(
      (u.app_metadata?.provider as string | undefined) ??
      (u.user_metadata?.provider as string | undefined)
    );

    // Build providers list from identities + last provider
    const providersSet = new Set<AuthProvider>();
    if (Array.isArray(u.identities)) {
      for (const ident of u.identities) {
        const p = mapProvider(ident.provider as string | undefined);
        if (p) providersSet.add(p);
      }
    }
    if (lastProvider) providersSet.add(lastProvider);
    const providers = Array.from(providersSet);

    // Optional username/phone
    const username =
      (u.user_metadata?.preferred_username as string | undefined) ??
      (u.user_metadata?.username as string | undefined) ??
      undefined;

    const phoneNumber = (u.phone as string | undefined) ?? undefined;

    // Upsert vào public.User
    const user = await prisma.user.upsert({
      where: { id: u.id },
      create: {
        id: u.id,
        supabaseUserId: u.id,
        email: safeEmail,
        emailNormalized,
        username,
        fullName,
        avatarUrl,
        phoneNumber,
        emailVerifiedAt,
        role: UserRole.customer,
        status: UserStatus.enum.active,
        activityStatus: undefined, // để default available
        isOnline: false,
        lastSignInAt,
        publicMetadata: (u.user_metadata as object) ?? {},
        externalAccounts: Array.isArray(u.identities)
          ? { identities: u.identities }
          : undefined,
        providers, // gán trực tiếp khi create
        lastProvider: lastProvider ?? undefined,
      },
      update: {
        supabaseUserId: u.id,
        email: safeEmail,
        emailNormalized,
        username,
        fullName,
        avatarUrl,
        phoneNumber,
        emailVerifiedAt,
        lastSignInAt,
        publicMetadata: (u.user_metadata as object) ?? {},
        // chỉ cập nhật nếu có identities, để không xoá mất dữ liệu cũ
        externalAccounts: Array.isArray(u.identities)
          ? { identities: u.identities }
          : undefined,
        // với mảng enum phải dùng set khi update
        providers: { set: providers },
        lastProvider: lastProvider ?? undefined,
      },
    });

    return user;
  } catch (err) {
    // Để service/controller phía trên bắt
    throw err;
  }
}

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

function normalizeEmail(email: string): string {
  return email.toLowerCase().trim();
}

export const User = {
  /** Upsert User + UserIdentity từ Supabase user (UUID giống nhau) */
  async syncFromSupabase(raw: SupaUser | SyncFromSupabaseInput) {
    try {
      const u = syncFromSupabaseSchema.parse(raw as any);
      const email = u.email ?? u.user_metadata?.email;
      const normalizedEmail = normalizeEmail(email || "");
      const fullName =
        u.user_metadata?.full_name ||
        u.user_metadata?.name ||
        [u.user_metadata?.first_name, u.user_metadata?.last_name].filter(Boolean).join(" ") ||
        undefined;
      const avatarUrl = u.user_metadata?.avatar_url ?? undefined;
      const emailVerifiedAt = u.email_confirmed_at ? new Date(u.email_confirmed_at) : undefined;

      // No need for transaction with single upsert
      const dbUser = await prisma.user.upsert({
        where: { id: u.id },
        create: {
          id: u.id,
          email: email ?? `unknown+${u.id}@example.local`,
          emailNormalized: normalizedEmail || `unknown+${u.id}@example.local`,
          fullName,
          avatarUrl,
          emailVerifiedAt,
          role: UserRole.customer,
          status: "active",
          lastSignInAt: new Date(),
          publicMetadata: u.user_metadata ?? {},
          externalAccounts: u.identities ? { identities: u.identities } : undefined,
        },
        update: {
          email: email ?? undefined,
          emailNormalized: normalizedEmail || undefined,
          fullName,
          avatarUrl,
          emailVerifiedAt,
          lastSignInAt: new Date(),
          publicMetadata: u.user_metadata ?? {},
          externalAccounts: u.identities ? { identities: u.identities } : undefined,
        },
      });
      // // Use a single transaction to avoid multiple queries
      // const dbUser = await prisma.$transaction(async (tx) => {
      //   const user = await tx.user.upsert({
      //     where: { id: u.id },
      //     create: {
      //       id: u.id,
      //       email: email ?? `unknown+${u.id}@example.local`,
      //       emailNormalized: normalizedEmail || `unknown+${u.id}@example.local`,
      //       fullName,
      //       avatarUrl,
      //       emailVerifiedAt,
      //       role: UserRole.customer,
      //       status: "active",
      //       lastSignInAt: new Date(),
      //       publicMetadata: u.user_metadata ?? {},
      //       externalAccounts: u.identities ? { identities: u.identities } : undefined,
      //     },
      //     update: {
      //       email: email ?? undefined,
      //       emailNormalized: normalizedEmail || undefined,
      //       fullName,
      //       avatarUrl,
      //       emailVerifiedAt,
      //       lastSignInAt: new Date(),
      //       publicMetadata: u.user_metadata ?? {},
      //       externalAccounts: u.identities ? { identities: u.identities } : undefined,
      //     },
      //   });

      //   // Process identities in the same transaction
      //   for (const ident of u.identities ?? []) {
      //     const provider = mapProvider(ident.provider);
      //     if (!provider) continue;
      //     const providerUserId =
      //       ident.id || ident.user_id || ident.identity_data?.sub || undefined;
      //     if (!providerUserId) continue;

      //     const identEmail = ident.identity_data?.email ?? email ?? undefined;
      //     const emailVerified =
      //       ident.identity_data?.email_verified ??
      //       (u.email_confirmed_at ? true : undefined);

      //     // await tx.userIdentity.upsert({
      //     //   where: { provider_providerUserId: { provider, providerUserId } },
      //     //   create: {
      //     //     userId: user.id,
      //     //     provider,
      //     //     providerUserId,
      //     //     email: identEmail,
      //     //     emailVerified: emailVerified ?? undefined,
      //     //     raw: ident as any,
      //     //   },
      //     //   update: {
      //     //     userId: user.id,
      //     //     email: identEmail,
      //     //     emailVerified: emailVerified ?? undefined,
      //     //     raw: ident as any,
      //     //   },
      //     // });
      //   }

      //   return user;
      // });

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

// ============================================================================
// ============================================================================
// ============================================================================
// ============================================================================
// ============================================================================
// ============================================================================
// ============================================================================
// ============================================================================
// ============================================================================
// ============================================================================
// ============================================================================
// ============================================================================
// ============================================================================
// ============================================================================

// =========================
// HELPER FUNCTIONS
// =========================

/**
 * Check if user exists
 */
const checkUserExists = async (userId: string): Promise<boolean> => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });
    return !!user;
  } catch (error) {
    console.error('Error checking user existence:', error);
    throw error;
  }
};

// =========================
// ADDRESS SERVICES
// =========================

/**
 * Create a new address
 */
export const createAddress = async (data: CreateAddress): Promise<Address> => {
  try {
    // Validate user exists
    const userExists = await checkUserExists(data.userId);
    if (!userExists) {
      throw new Error('User not found');
    }

    // If this address is set as default, unset other default addresses for this user
    if (data.isDefault) {
      await prisma.address.updateMany({
        where: { userId: data.userId, isDefault: true },
        data: { isDefault: false },
      });
    }

    const address = await prisma.address.create({
      data: {
        userId: data.userId,
        recipientName: data.recipientName,
        recipientPhone: data.recipientPhone,
        streetAddress: data.streetAddress,
        ward: data.ward || null,
        district: data.district,
        city: data.city,
        country: data.country || 'Vietnam',
        lat: data.lat !== undefined ? new Prisma.Decimal(data.lat) : null,
        lng: data.lng !== undefined ? new Prisma.Decimal(data.lng) : null,
        tag: data.tag || null,
        note: data.note || null,
        isDefault: data.isDefault ?? false,
      },
    });

    return address as Address;
  } catch (error) {
    console.error('Error creating address:', error);
    throw error;
  }
};

/**
 * Get address by ID
 */
export const getAddressById = async (id: string): Promise<Address | null> => {
  try {
    const address = await prisma.address.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
      },
    });

    return address as Address | null;
  } catch (error) {
    console.error('Error getting address by ID:', error);
    throw error;
  }
};

/**
 * Get all addresses with filtering and pagination
 */
export const getAddresses = async (
  query: AddressQuery
): Promise<{ data: Address[]; pagination: any }> => {
  try {
    const { userId, city, district, tag, isDefault, search, page, limit, sortBy, sortOrder } =
      query;

    // Build where clause
    const where: Prisma.AddressWhereInput = {};

    if (userId) {
      where.userId = userId;
    }

    if (city) {
      where.city = city;
    }

    if (district) {
      where.district = district;
    }

    if (tag) {
      where.tag = tag;
    }

    if (isDefault !== undefined) {
      where.isDefault = isDefault;
    }

    // Search across multiple fields
    if (search) {
      where.OR = [
        { recipientName: { contains: search, mode: 'insensitive' } },
        { streetAddress: { contains: search, mode: 'insensitive' } },
        { district: { contains: search, mode: 'insensitive' } },
        { city: { contains: search, mode: 'insensitive' } },
      ];
    }

    // Calculate pagination
    const skip = (page - 1) * limit;

    // Execute queries in parallel
    const [addresses, total] = await Promise.all([
      prisma.address.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
        include: {
          user: {
            select: {
              id: true,
              fullName: true,
              email: true,
            },
          },
        },
      }),
      prisma.address.count({ where }),
    ]);

    return {
      data: addresses as Address[],
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  } catch (error) {
    console.error('Error getting addresses:', error);
    throw error;
  }
};

/**
 * Update address by ID
 */
export const updateAddress = async (id: string, data: UpdateAddress): Promise<Address> => {
  try {
    // Check if address exists
    const existingAddress = await prisma.address.findUnique({
      where: { id },
    });

    if (!existingAddress) {
      throw new Error('Address not found');
    }

    // If setting this address as default, unset other default addresses for this user
    if (data.isDefault === true) {
      await prisma.address.updateMany({
        where: { userId: existingAddress.userId, isDefault: true, NOT: { id } },
        data: { isDefault: false },
      });
    }

    // Prepare update data
    const updateData: Prisma.AddressUpdateInput = {};

    if (data.recipientName !== undefined) updateData.recipientName = data.recipientName;
    if (data.recipientPhone !== undefined) updateData.recipientPhone = data.recipientPhone;
    if (data.streetAddress !== undefined) updateData.streetAddress = data.streetAddress;
    if (data.ward !== undefined) updateData.ward = data.ward;
    if (data.district !== undefined) updateData.district = data.district;
    if (data.city !== undefined) updateData.city = data.city;
    if (data.country !== undefined) updateData.country = data.country;
    if (data.lat !== undefined)
      updateData.lat = data.lat !== null ? new Prisma.Decimal(data.lat) : null;
    if (data.lng !== undefined)
      updateData.lng = data.lng !== null ? new Prisma.Decimal(data.lng) : null;
    if (data.tag !== undefined) updateData.tag = data.tag;
    if (data.note !== undefined) updateData.note = data.note;
    if (data.isDefault !== undefined) updateData.isDefault = data.isDefault;

    const address = await prisma.address.update({
      where: { id },
      data: updateData,
    });

    return address as Address;
  } catch (error) {
    console.error('Error updating address:', error);
    throw error;
  }
};

/**
 * Delete address by ID
 */
export const deleteAddress = async (id: string): Promise<void> => {
  try {
    await prisma.address.delete({
      where: { id },
    });
  } catch (error) {
    console.error('Error deleting address:', error);
    throw error;
  }
};

/**
 * Set address as default
 */
export const setDefaultAddress = async (id: string): Promise<Address> => {
  try {
    // Get the address to update
    const address = await prisma.address.findUnique({
      where: { id },
    });

    if (!address) {
      throw new Error('Address not found');
    }

    // Unset other default addresses for this user
    await prisma.address.updateMany({
      where: { userId: address.userId, isDefault: true, NOT: { id } },
      data: { isDefault: false },
    });

    // Set this address as default
    const updatedAddress = await prisma.address.update({
      where: { id },
      data: { isDefault: true },
    });

    return updatedAddress as Address;
  } catch (error) {
    console.error('Error setting default address:', error);
    throw error;
  }
};

/**
 * Get user's default address
 */
export const getDefaultAddress = async (userId: string): Promise<Address | null> => {
  try {
    const address = await prisma.address.findFirst({
      where: { userId, isDefault: true },
    });

    return address as Address | null;
  } catch (error) {
    console.error('Error getting default address:', error);
    throw error;
  }
};
