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
import { prisma } from '@/lib/prisma';
import type { Request, Response } from "express";
import { createAdministrator } from "@/lib/supabase/admin";
import {
  buildAppMetadataFromDB,
  buildUserMetadataFromDBFull,
  getUserOrgRestaurant,
  mapProvider,
  normalizeEmail,
} from "@/lib/utils/formatters";
import jwt from "jsonwebtoken";
import {
  checkUserExists
} from '@/services/helper'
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

/**
 * Get users with filtering, searching and pagination
 */
export async function getUser(query: {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  role?: string;
  activityStatus?: string;
  isOnline?: boolean;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}) {
  try {
    const {
      page = 1,
      limit = 10,
      search,
      status,
      role,
      activityStatus,
      isOnline,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = query;

    const skip = (page - 1) * limit;

    // Build where clause
    const where: any = {};

    if (search) {
      where.OR = [
        { email: { contains: search, mode: 'insensitive' } },
        { username: { contains: search, mode: 'insensitive' } },
        { fullName: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (status) {
      where.status = status;
    }

    if (role) {
      where.role = role;
    }

    if (activityStatus) {
      where.activityStatus = activityStatus;
    }

    if (isOnline !== undefined) {
      where.isOnline = isOnline;
    }

    // Get total count
    const total = await prisma.user.count({ where });

    // Get users with pagination
    const users = await prisma.user.findMany({
      where,
      skip,
      take: limit,
      orderBy: {
        [sortBy]: sortOrder,
      },
      select: {
        id: true,
        username: true,
        email: true,
        emailNormalized: true,
        firstName: true,
        lastName: true,
        fullName: true,
        phoneCode: true,
        phoneNumber: true,
        avatarUrl: true,
        emailVerifiedAt: true,
        phoneVerifiedAt: true,
        status: true,
        role: true,
        activityStatus: true,
        isOnline: true,
        lastActivityAt: true,
        lastSeenAt: true,
        dateOfBirth: true,
        gender: true,
        loyaltyPoints: true,
        totalOrders: true,
        totalSpent: true,
        lastSignInAt: true,
        supabaseUserId: true,
        providers: true,
        lastProvider: true,
        createdAt: true,
        updatedAt: true,
        // Exclude sensitive fields
      },
    });

    return {
      data: users,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  } catch (error) {
    console.error('Error in getUser service:', error);
    throw error;
  }
}

/**
 * Get user by ID
 */
export async function getUserById(id: string) {
  try {
    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        username: true,
        email: true,
        emailNormalized: true,
        firstName: true,
        lastName: true,
        fullName: true,
        phoneCode: true,
        phoneNumber: true,
        avatarUrl: true,
        emailVerifiedAt: true,
        phoneVerifiedAt: true,
        status: true,
        role: true,
        activityStatus: true,
        isOnline: true,
        lastActivityAt: true,
        lastSeenAt: true,
        dateOfBirth: true,
        gender: true,
        loyaltyPoints: true,
        totalOrders: true,
        totalSpent: true,
        lastSignInAt: true,
        supabaseUserId: true,
        providers: true,
        lastProvider: true,
        publicMetadata: true,
        createdAt: true,
        updatedAt: true,
        // Relations if needed
        addresses: {
          select: {
            id: true,
            recipientName: true,
            recipientPhone: true,
            streetAddress: true,
            ward: true,
            district: true,
            city: true,
            country: true,
            isDefault: true,
          },
        },
        userStatistics: true,
      },
    });

    if (!user) {
      throw new Error('User not found');
    }

    return user;
  } catch (error) {
    console.error('Error in getUserById service:', error);
    throw error;
  }
}

/**
 * Create new user
 */
export async function createUser(data: {
  id: string;
  email: string;
  username?: string;
  firstName?: string;
  lastName?: string;
  fullName?: string;
  phoneCode?: string;
  phoneNumber?: string;
  avatarUrl?: string;
  status?: string;
  role?: string;
  activityStatus?: string;
  emailVerifiedAt?: Date;
  phoneVerifiedAt?: Date;
  dateOfBirth?: Date;
  gender?: string;
  publicMetadata?: any;
  privateMetadata?: any;
  unsafeMetadata?: any;
}) {
  try {
    // Normalize email
    const emailNormalized = data.email.toLowerCase().trim();

    // Check if user already exists
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { id: data.id },
          { email: data.email },
          { emailNormalized },
        ],
      },
    });

    if (existingUser) {
      throw new Error('User already exists with this ID or email');
    }

    // Check username uniqueness if provided
    if (data.username) {
      const existingUsername = await prisma.user.findUnique({
        where: { username: data.username },
      });

      if (existingUsername) {
        throw new Error('Username already taken');
      }
    }

    // Create user
    const user = await prisma.user.create({
      data: {
        id: data.id,
        email: data.email,
        emailNormalized,
        username: data.username,
        firstName: data.firstName,
        lastName: data.lastName,
        fullName: data.fullName || [data.firstName, data.lastName].filter(Boolean).join(' '),
        phoneCode: data.phoneCode,
        phoneNumber: data.phoneNumber,
        avatarUrl: data.avatarUrl,
        status: data.status as any || 'active',
        role: data.role as any || 'customer',
        activityStatus: data.activityStatus as any || 'available',
        emailVerifiedAt: data.emailVerifiedAt,
        phoneVerifiedAt: data.phoneVerifiedAt,
        dateOfBirth: data.dateOfBirth,
        gender: data.gender,
        publicMetadata: data.publicMetadata,
        privateMetadata: data.privateMetadata,
        unsafeMetadata: data.unsafeMetadata,
        supabaseUserId: data.id, // Same as ID for Supabase auth
      },
    });

    return user;
  } catch (error) {
    console.error('Error in createUser service:', error);
    throw error;
  }
}

/**
 * Update user
 */
export async function updateUser(id: string, data: {
  username?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  fullName?: string | null;
  phoneCode?: string | null;
  phoneNumber?: string | null;
  avatarUrl?: string | null;
  status?: string;
  role?: string;
  activityStatus?: string;
  emailVerifiedAt?: Date | null;
  phoneVerifiedAt?: Date | null;
  dateOfBirth?: Date | null;
  gender?: string | null;
  publicMetadata?: any;
  privateMetadata?: any;
  unsafeMetadata?: any;
}) {
  try {
    const admin = createAdministrator();
    let supabaseUser: SupaUser | null = null;

    const preSyncUser = await prisma.user.findUnique({
      where: { id },
      select: { id: true, supabaseUserId: true },
    });
    const supabaseLookupId = preSyncUser?.supabaseUserId ?? id;

    try {
      const { data: supabaseData, error: supabaseError } =
        await admin.auth.admin.getUserById(supabaseLookupId);
      if (supabaseError) {
        throw supabaseError;
      }
      supabaseUser = supabaseData?.user ?? null;
      if (supabaseUser) {
        await syncFromSupabase(supabaseUser);
      }
    } catch (error) {
      console.warn(`⚠️ Failed to sync Supabase → DB for user ${id}:`, error);
    }

    // Check if user exists (after potential Supabase sync)
    const existingUser = await prisma.user.findUnique({
      where: { id },
    });

    if (!existingUser) {
      throw new Error('User not found');
    }

    // Check username uniqueness if provided and changed
    if (data.username && data.username !== existingUser.username) {
      const existingUsername = await prisma.user.findUnique({
        where: { username: data.username },
      });

      if (existingUsername) {
        throw new Error('Username already taken');
      }
    }

    // Update user
    const updateData: any = {};

    // Only include fields that are provided
    if (data.username !== undefined) updateData.username = data.username;
    if (data.firstName !== undefined) updateData.firstName = data.firstName;
    if (data.lastName !== undefined) updateData.lastName = data.lastName;
    if (data.fullName !== undefined) updateData.fullName = data.fullName;
    if (data.phoneCode !== undefined) updateData.phoneCode = data.phoneCode;
    if (data.phoneNumber !== undefined) updateData.phoneNumber = data.phoneNumber;
    if (data.avatarUrl !== undefined) updateData.avatarUrl = data.avatarUrl;
    if (data.status !== undefined) updateData.status = data.status;
    if (data.role !== undefined) updateData.role = data.role;
    if (data.activityStatus !== undefined) updateData.activityStatus = data.activityStatus;
    if (data.emailVerifiedAt !== undefined) updateData.emailVerifiedAt = data.emailVerifiedAt;
    if (data.phoneVerifiedAt !== undefined) updateData.phoneVerifiedAt = data.phoneVerifiedAt;
    if (data.dateOfBirth !== undefined) updateData.dateOfBirth = data.dateOfBirth;
    if (data.gender !== undefined) updateData.gender = data.gender;
    if (data.publicMetadata !== undefined) updateData.publicMetadata = data.publicMetadata;
    if (data.privateMetadata !== undefined) updateData.privateMetadata = data.privateMetadata;
    if (data.unsafeMetadata !== undefined) updateData.unsafeMetadata = data.unsafeMetadata;

    const user = await prisma.user.update({
      where: { id },
      data: updateData,
    });

    try {
      const userRelations = await prisma.user.findUnique({
        where: { id: user.id },
        select: {
          organizationsOwned: {
            select: { id: true, name: true, logoUrl: true },
          },
          organizationMemberships: {
            select: {
              organization: { select: { id: true, name: true, logoUrl: true } },
            },
          },
          restaurantsManaged: {
            select: { id: true, name: true, logoUrl: true },
          },
          restaurantStaffRoles: {
            select: {
              restaurant: { select: { id: true, name: true, logoUrl: true } },
            },
          },
        },
      });

      const organization =
        userRelations?.organizationsOwned?.[0] ??
        userRelations?.organizationMemberships?.[0]?.organization ??
        null;
      const restaurant =
        userRelations?.restaurantsManaged?.[0] ??
        userRelations?.restaurantStaffRoles?.[0]?.restaurant ??
        null;

      const appMetadata = buildAppMetadataFromDB({
        user,
        organization,
        restaurant,
      });
      const userMetadata = buildUserMetadataFromDBFull(user as any);
      const mergedAppMetadata = {
        ...(supabaseUser?.app_metadata ?? {}),
        ...appMetadata,
      };
      const mergedUserMetadata = {
        ...(supabaseUser?.user_metadata ?? {}),
        ...userMetadata,
      };

      const supabaseId = user.supabaseUserId ?? user.id;
      await admin.auth.admin.updateUserById(supabaseId, {
        app_metadata: mergedAppMetadata,
        user_metadata: mergedUserMetadata,
      });
    } catch (error) {
      console.warn(`⚠️ Failed to sync DB → Supabase for user ${id}:`, error);
    }

    return user;
  } catch (error) {
    console.error('Error in updateUser service:', error);
    throw error;
  }
}

/**
 * Update user status
 */
export async function updateUserStatus(id: string, data: {
  status: string;
  reason?: string;
}) {
  try {
    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { id },
    });

    if (!existingUser) {
      throw new Error('User not found');
    }

    // Update user status
    const updateData: any = {
      status: data.status,
    };

    // Store reason in privateMetadata if provided
    if (data.reason) {
      const privateMetadata = (existingUser.privateMetadata as any) || {};
      updateData.privateMetadata = {
        ...privateMetadata,
        statusChangeHistory: [
          ...((privateMetadata.statusChangeHistory as any[]) || []),
          {
            from: existingUser.status,
            to: data.status,
            reason: data.reason,
            changedAt: new Date().toISOString(),
          },
        ],
      };
    }

    // Handle status-specific logic
    if (data.status === 'banned' || data.status === 'suspended') {
      updateData.locked = true;
    } else if (data.status === 'active') {
      updateData.locked = false;
      updateData.lockoutExpiresInSeconds = null;
    }

    const user = await prisma.user.update({
      where: { id },
      data: updateData,
    });

    return user;
  } catch (error) {
    console.error('Error in updateUserStatus service:', error);
    throw error;
  }
}

/**
 * Update user activity
 */
export async function updateUserActivity(id: string, data: {
  activityStatus?: string;
  isOnline?: boolean;
  lastActivityAt?: Date;
  lastSeenAt?: Date;
}) {
  try {
    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { id },
    });

    if (!existingUser) {
      throw new Error('User not found');
    }

    // Build update data
    const updateData: any = {};

    if (data.activityStatus !== undefined) {
      updateData.activityStatus = data.activityStatus;
    }

    if (data.isOnline !== undefined) {
      updateData.isOnline = data.isOnline;
      // Auto update lastActivityAt when going online
      if (data.isOnline) {
        updateData.lastActivityAt = new Date();
      } else {
        updateData.lastSeenAt = new Date();
      }
    }

    if (data.lastActivityAt !== undefined) {
      updateData.lastActivityAt = data.lastActivityAt;
    }

    if (data.lastSeenAt !== undefined) {
      updateData.lastSeenAt = data.lastSeenAt;
    }

    const user = await prisma.user.update({
      where: { id },
      data: updateData,
    });

    return user;
  } catch (error) {
    console.error('Error in updateUserActivity service:', error);
    throw error;
  }
}

/**
 * Delete user (soft delete by setting status to inactive)
 */
export async function deleteUser(id: string) {
  try {
    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { id },
    });

    if (!existingUser) {
      throw new Error('User not found');
    }

    // Soft delete: set status to inactive
    await prisma.user.update({
      where: { id },
      data: {
        status: 'inactive',
        deleteSelfEnabled: false,
      },
    });

    // If you want hard delete, uncomment:
    // await prisma.user.delete({ where: { id } });

    return { message: 'User deleted successfully' };
  } catch (error) {
    console.error('Error in deleteUser service:', error);
    throw error;
  }
}

/**
 * Sync User from Database to Supabase Auth
 */
export async function syncUserDbToAuth(input: unknown) {
  try {
    const { user } = input as { user: any; session?: any };

    if (!user) {
      throw httpError(400, "User is required");
    }

    const admin = createAdministrator();
    const lookupId = user.id as string | undefined;

    if (!lookupId) {
      throw httpError(400, "User ID is required");
    }

    const existingDbUser =
      (await prisma.user.findUnique({ where: { id: lookupId } })) ??
      (await prisma.user.findFirst({ where: { supabaseUserId: lookupId } }));

    if (!existingDbUser) {
      throw httpError(404, "User not found");
    }

    const { organization, restaurant } = await getUserOrgRestaurant(existingDbUser.id);
    const userMetadata = buildUserMetadataFromDBFull(existingDbUser as any);
    const appMetadata = buildAppMetadataFromDB({
      user: existingDbUser,
      organization,
      restaurant,
    });

    await admin.auth.admin.updateUserById(existingDbUser.supabaseUserId ?? lookupId, {
      user_metadata: userMetadata,
      app_metadata: appMetadata,
    });

    console.log(`✅ Synced DB → Auth metadata for user ${existingDbUser.id}`);

    return {
      success: true,
      message: 'User synced DB → Auth successfully',
      userId: existingDbUser.id,
    };
  } catch (error) {
    console.error('Error in syncUserDbToAuth service:', error);
    throw error;
  }
}

/**
 * Sync User from Supabase Auth to Database
 */
export async function syncUserAuthToDb(input: unknown) {
  try {
    const { user } = input as { user: any; session?: any };

    if (!user) {
      throw httpError(400, "User is required");
    }

    const u = syncFromSupabaseSchema.parse(user);

    const existingDbUser = await prisma.user.findUnique({
      where: { id: u.id },
      select: { id: true, privateMetadata: true },
    });

    // Email
    const emailRaw = u.email ?? u.user_metadata?.email;
    const email = emailRaw ?? `unknown+${u.id}@example.local`;
    const emailNormalized = normalizeEmail(email);
    const emailVerifiedAt = u.email_confirmed_at ? new Date(u.email_confirmed_at) : null;

    // Name fields
    const firstName = u.user_metadata?.first_name || null;
    const lastName = u.user_metadata?.last_name || null;
    const fullName =
      u.user_metadata?.full_name ||
      u.user_metadata?.name ||
      [firstName, lastName].filter(Boolean).join(" ") ||
      null;

    // Username
    const username =
      u.user_metadata?.preferred_username ||
      u.user_metadata?.username ||
      null;

    // Avatar
    const avatarUrl =
      u.user_metadata?.avatar_url ||
      u.user_metadata?.picture ||
      null;

    // Phone
    const phoneNumber = u.phone || u.user_metadata?.phone_number || null;
    const phoneCode = u.user_metadata?.phone_code || null;
    const phoneVerifiedAt = u.user_metadata?.phone_verified_at
      ? new Date(u.user_metadata.phone_verified_at)
      : null;

    // Personal info
    const dateOfBirth = u.user_metadata?.date_of_birth
      ? new Date(u.user_metadata.date_of_birth)
      : null;
    const gender = u.user_metadata?.gender || null;

    // Activity
    const lastSignInAt = u.last_sign_in_at ? new Date(u.last_sign_in_at) : new Date();

    // Auth providers
    const lastProvider = mapProvider(
      (u.app_metadata?.provider as string | undefined) ??
      (u.user_metadata?.provider as string | undefined)
    );

    const providersSet = new Set<AuthProvider>();
    if (Array.isArray(u.identities)) {
      for (const ident of u.identities) {
        const provider = mapProvider(ident.provider);
        if (provider) providersSet.add(provider);
      }
    }
    if (lastProvider) providersSet.add(lastProvider);
    const providers = Array.from(providersSet);

    // Prepare metadata
    const publicMetadata = u.user_metadata ?? {};
    const privateMetadata = {
      ...(existingDbUser?.privateMetadata as any || {}),
    };
    const externalAccounts = u.identities ? { identities: u.identities } : undefined;

    // === Upsert user to database ===
    const dbUser = await prisma.user.upsert({
      where: { id: u.id },
      create: {
        // === CREATE: New user ===
        // Primary keys
        id: u.id,
        supabaseUserId: u.id,

        // Email (required)
        email,
        emailNormalized,
        emailVerifiedAt,

        // Name
        firstName,
        lastName,
        fullName,
        username,

        // Contact
        phoneNumber,
        phoneCode,
        phoneVerifiedAt,

        // Profile
        avatarUrl,
        dateOfBirth,
        gender,

        // Auth providers
        providers,
        lastProvider,

        // Activity
        lastSignInAt,

        // Metadata
        publicMetadata,
        privateMetadata,
        externalAccounts,

        // === DB-specific fields (defaults for new users) ===
        role: UserRole.customer,
        status: "active" as any,
        activityStatus: "available" as any,
        isOnline: false,
        loyaltyPoints: 0,
        totalOrders: 0,
        totalSpent: 0,
      },
      update: {
        // === UPDATE: Existing user - only update Supabase Auth fields ===
        supabaseUserId: u.id,

        // Email
        email,
        emailNormalized,
        emailVerifiedAt,

        // Name
        firstName,
        lastName,
        fullName,
        username,

        // Contact
        phoneNumber,
        phoneCode,
        phoneVerifiedAt,

        // Profile
        avatarUrl,
        dateOfBirth,
        gender,

        // Auth providers
        providers: { set: providers },
        lastProvider,

        // Activity
        lastSignInAt,

        // Metadata
        publicMetadata,
        privateMetadata,
        externalAccounts,
      },
    });

    console.log(`✅ Synced Auth → DB for user ${dbUser.id}`);

    return {
      success: true,
      message: 'User synced Auth → DB successfully',
      userId: dbUser.id,
    };
  } catch (error) {
    console.error('Error in syncUserAuthToDb service:', error);
    throw error;
  }
}

/**
 * Sync User from Supabase Auth to Database
 * - Syncs all Supabase Auth fields to corresponding DB fields
 * - Preserves DB-specific fields (role, status, loyaltyPoints, etc.)
 * - Updates app_metadata with organization_id and restaurant_id
 * 
 * Complete standalone implementation without using User.syncFromSupabase
 */
export async function syncUser(input: unknown) {
  try {
    const { user, session } = input as { user: any; session: any };

    if (!user || !session) {
      throw httpError(400, "User and session are required");
    }

    const admin = createAdministrator();

    // === STEP 1: Sync DB → Auth first (if user exists) ===
    const existingDbUser = await prisma.user.findUnique({
      where: { id: user.id },
    });

    if (existingDbUser) {
      try {
        const { organization, restaurant } = await getUserOrgRestaurant(existingDbUser.id);
        const userMetadata = buildUserMetadataFromDBFull(existingDbUser as any);
        const appMetadata = buildAppMetadataFromDB({
          user: existingDbUser,
          organization,
          restaurant,
        });
        const mergedUserMetadata = userMetadata;

        await admin.auth.admin.updateUserById(existingDbUser.supabaseUserId ?? user.id, {
          user_metadata: mergedUserMetadata,
          app_metadata: appMetadata,
        });
        console.log(`✅ Synced DB → Auth metadata for user ${user.id}`);
      } catch (error) {
        console.error(`⚠️ Failed to sync DB → Auth for user ${user.id}:`, error);
      }
    }

    // === STEP 2: Sync Auth → DB ===
    // Parse and validate Supabase user data
    const u = syncFromSupabaseSchema.parse(user);

    // === Extract all fields from Supabase Auth ===
    
    // Email
    const emailRaw = u.email ?? u.user_metadata?.email;
    const email = emailRaw ?? `unknown+${u.id}@example.local`;
    const emailNormalized = normalizeEmail(email);
    const emailVerifiedAt = u.email_confirmed_at ? new Date(u.email_confirmed_at) : null;

    // Name fields
    const firstName = u.user_metadata?.first_name || null;
    const lastName = u.user_metadata?.last_name || null;
    const fullName =
      u.user_metadata?.full_name ||
      u.user_metadata?.name ||
      [firstName, lastName].filter(Boolean).join(" ") ||
      null;

    // Username
    const username =
      u.user_metadata?.preferred_username ||
      u.user_metadata?.username ||
      null;

    // Avatar
    const avatarUrl =
      u.user_metadata?.avatar_url ||
      u.user_metadata?.picture ||
      null;

    // Phone
    const phoneNumber = u.phone || u.user_metadata?.phone_number || null;
    const phoneCode = u.user_metadata?.phone_code || null;
    const phoneVerifiedAt = u.user_metadata?.phone_verified_at
      ? new Date(u.user_metadata.phone_verified_at)
      : null;

    // Personal info
    const dateOfBirth = u.user_metadata?.date_of_birth
      ? new Date(u.user_metadata.date_of_birth)
      : null;
    const gender = u.user_metadata?.gender || null;

    // Activity
    const lastSignInAt = u.last_sign_in_at ? new Date(u.last_sign_in_at) : new Date();

    // Auth providers
    const lastProvider = mapProvider(
      (u.app_metadata?.provider as string | undefined) ??
      (u.user_metadata?.provider as string | undefined)
    );

    const providersSet = new Set<AuthProvider>();
    if (Array.isArray(u.identities)) {
      for (const ident of u.identities) {
        const provider = mapProvider(ident.provider);
        if (provider) providersSet.add(provider);
      }
    }
    if (lastProvider) providersSet.add(lastProvider);
    const providers = Array.from(providersSet);

    // Prepare metadata
    const publicMetadata = u.user_metadata ?? {};
    const privateMetadata = {
      ...(existingDbUser?.privateMetadata as any || {}),
    };
    const externalAccounts = u.identities ? { identities: u.identities } : undefined;

    // === Upsert user to database ===
    const dbUser = await prisma.user.upsert({
      where: { id: u.id },
      create: {
        // === CREATE: New user ===
        // Primary keys
        id: u.id,
        supabaseUserId: u.id,

        // Email (required)
        email,
        emailNormalized,
        emailVerifiedAt,

        // Name
        firstName,
        lastName,
        fullName,
        username,

        // Contact
        phoneNumber,
        phoneCode,
        phoneVerifiedAt,

        // Profile
        avatarUrl,
        dateOfBirth,
        gender,

        // Auth providers
        providers,
        lastProvider,

        // Activity
        lastSignInAt,

        // Metadata
        publicMetadata,
        privateMetadata,
        externalAccounts,

        // === DB-specific fields (defaults for new users) ===
        role: UserRole.customer,
        status: "active" as any,
        activityStatus: "available" as any,
        isOnline: false,
        loyaltyPoints: 0,
        totalOrders: 0,
        totalSpent: 0,
      },
      update: {
        // === UPDATE: Existing user - only update Supabase Auth fields ===
        supabaseUserId: u.id,

        // Email
        email,
        emailNormalized,
        emailVerifiedAt,

        // Name
        firstName,
        lastName,
        fullName,
        username,

        // Contact
        phoneNumber,
        phoneCode,
        phoneVerifiedAt,

        // Profile
        avatarUrl,
        dateOfBirth,
        gender,

        // Auth providers
        providers: { set: providers },
        lastProvider,

        // Activity
        lastSignInAt,

        // Metadata
        publicMetadata,
        privateMetadata,
        externalAccounts,

        // === DO NOT UPDATE DB-specific fields ===
        // Preserve: role, status, activityStatus, isOnline,
        // loyaltyPoints, totalOrders, totalSpent, etc.
      },
    });

    console.log(`✅ Synced Auth → DB for user ${dbUser.id}`);

    // === STEP 3: Sync final state DB → Auth again ===
    try {
      const { organization, restaurant } = await getUserOrgRestaurant(dbUser.id);
      const finalMetadata = buildUserMetadataFromDBFull(dbUser as any);
      const finalAppMetadata = buildAppMetadataFromDB({
        user: dbUser,
        organization,
        restaurant,
      });
      const mergedFinalUserMetadata = finalMetadata;
      const supabaseId = dbUser.supabaseUserId ?? u.id;

      await admin.auth.admin.updateUserById(supabaseId, {
        user_metadata: mergedFinalUserMetadata,
        app_metadata: finalAppMetadata,
      });
      console.log(`✅ Synced final DB → Auth metadata for user ${dbUser.id}`);
    } catch (metadataError) {
      console.error(`⚠️ Failed to sync final metadata for user ${dbUser.id}:`, metadataError);
    }

    // === Return result ===
    return {
      success: true,
      message: 'User synced successfully',
    };
  } catch (error: any) {
    console.error('❌ Error syncing user:', error);
    throw error;
  }
}

/**
 * Reset Supabase user/app metadata to null
 */
export async function resetUser(id: string) {
  try {
    const admin = createAdministrator();

    const dbUser = await prisma.user.findUnique({
      where: { id },
      select: { id: true, supabaseUserId: true },
    });

    let supabaseId = id;

    if (dbUser?.supabaseUserId) {
      supabaseId = dbUser.supabaseUserId;
    } else if (dbUser?.id) {
      supabaseId = dbUser.id;
    } else {
      const lookupUser = await prisma.user.findFirst({
        where: { supabaseUserId: id },
        select: { id: true, supabaseUserId: true },
      });

      if (lookupUser?.supabaseUserId) {
        supabaseId = lookupUser.supabaseUserId;
      } else if (lookupUser?.id) {
        supabaseId = lookupUser.id;
      }
    }

    const { data, error } = await admin.auth.admin.updateUserById(supabaseId, {
      app_metadata: null as any,
      user_metadata: null as any,
    });

    if (error) {
      throw error;
    }

    return {
      success: true,
      userId: supabaseId,
      data,
    };
  } catch (error) {
    console.error('Error in resetUser service:', error);
    throw error;
  }
}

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



export const User = {
  /** Upsert User + UserIdentity từ Supabase user (UUID giống nhau) */
  async syncFromSupabase(raw: SupaUser | SyncFromSupabaseInput) {
    try {
      const u = syncFromSupabaseSchema.parse(raw as any);
      
      // === Extract data from Supabase Auth ===
      // Email
      const email = u.email ?? u.user_metadata?.email;
      const normalizedEmail = normalizeEmail(email || "");
      
      // Name fields
      const firstName = u.user_metadata?.first_name;
      const lastName = u.user_metadata?.last_name;
      const fullName =
        u.user_metadata?.full_name ||
        u.user_metadata?.name ||
        [firstName, lastName].filter(Boolean).join(" ") ||
        undefined;
      
      // Username
      const username =
        u.user_metadata?.preferred_username ||
        u.user_metadata?.username ||
        undefined;
      
      // Avatar
      const avatarUrl = 
        u.user_metadata?.avatar_url ||
        u.user_metadata?.picture ||
        undefined;
      
      // Phone
      const phoneNumber = u.phone || u.user_metadata?.phone_number || undefined;
      const phoneCode = u.user_metadata?.phone_code || undefined;
      
      // Verification dates
      const emailVerifiedAt = u.email_confirmed_at ? new Date(u.email_confirmed_at) : undefined;
      const phoneVerifiedAt = u.user_metadata?.phone_verified_at 
        ? new Date(u.user_metadata.phone_verified_at) 
        : undefined;
      
      // Personal info
      const dateOfBirth = u.user_metadata?.date_of_birth 
        ? new Date(u.user_metadata.date_of_birth) 
        : undefined;
      const gender = u.user_metadata?.gender || undefined;
      
      // Activity dates
      const lastSignInAt = u.last_sign_in_at ? new Date(u.last_sign_in_at) : new Date();
      
      // Providers
      const lastProvider = mapProvider(
        (u.app_metadata?.provider as string | undefined) ??
        (u.user_metadata?.provider as string | undefined)
      );
      
      const providersSet = new Set<AuthProvider>();
      if (Array.isArray(u.identities)) {
        for (const ident of u.identities) {
          const provider = mapProvider(ident.provider);
          if (provider) providersSet.add(provider);
        }
      }
      if (lastProvider) providersSet.add(lastProvider);
      const providers = Array.from(providersSet);
      
      // Get existing user to preserve DB-specific fields
      const existingUser = await prisma.user.findUnique({
        where: { id: u.id },
      });
      
      // Prepare metadata: DB-specific fields go to privateMetadata
      const privateMetadata: any = {
        ...(existingUser?.privateMetadata as any || {}),
      };
      
      // DB-specific fields that Auth doesn't have:
      // - loyaltyPoints, totalOrders, totalSpent (business metrics)
      // - status, role, activityStatus (managed by backend)
      // - isOnline, lastActivityAt, lastSeenAt (activity tracking)
      // - twoFactorEnabled, totpEnabled, backupCodeEnabled (security)
      // - banned, locked, lockoutExpiresInSeconds (security)
      // These are preserved from existing record or stay null/default
      
      // Upsert user with full Supabase Auth data
      const dbUser = await prisma.user.upsert({
        where: { id: u.id },
        create: {
          // Primary key
          id: u.id,
          supabaseUserId: u.id,
          
          // Email (required)
          email: email ?? `unknown+${u.id}@example.local`,
          emailNormalized: normalizedEmail || `unknown+${u.id}@example.local`,
          emailVerifiedAt,
          
          // Name fields
          firstName,
          lastName,
          fullName,
          username,
          
          // Contact
          phoneNumber,
          phoneCode,
          phoneVerifiedAt,
          
          // Profile
          avatarUrl,
          dateOfBirth,
          gender,
          
          // Auth providers
          providers,
          lastProvider,
          
          // Activity
          lastSignInAt,
          
          // Metadata
          publicMetadata: u.user_metadata ?? {},
          privateMetadata,
          externalAccounts: u.identities ? { identities: u.identities } : undefined,
          
          // DB-specific fields (defaults)
          role: UserRole.customer,
          status: "active",
          activityStatus: "available",
          isOnline: false,
          loyaltyPoints: 0,
          totalOrders: 0,
          totalSpent: 0,
        },
        update: {
          // Update Supabase Auth fields
          supabaseUserId: u.id,
          email: email ?? undefined,
          emailNormalized: normalizedEmail || undefined,
          emailVerifiedAt,
          
          firstName,
          lastName,
          fullName,
          username,
          
          phoneNumber,
          phoneCode,
          phoneVerifiedAt,
          
          avatarUrl,
          dateOfBirth,
          gender,
          
          providers: { set: providers },
          lastProvider,
          
          lastSignInAt,
          
          publicMetadata: u.user_metadata ?? {},
          privateMetadata,
          externalAccounts: u.identities ? { identities: u.identities } : undefined,
          
          // Preserve DB-specific fields by not updating them
          // role, status, activityStatus, isOnline, loyaltyPoints, etc.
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
