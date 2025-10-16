import { z } from "zod";

// Dùng cho cập nhật hồ sơ người dùng
export const updateProfileSchema = z.object({
  userId: z.string().uuid(),
  firstName: z.string().trim().min(1).optional(),
  lastName: z.string().trim().min(1).optional(),
  fullName: z.string().trim().min(1).optional(),
  avatarUrl: z.string().url().optional(),
  phoneCode: z.string().max(8).optional(),
  phoneNumber: z.string().max(20).optional(),
  gender: z.string().max(10).optional(),
  dateOfBirth: z.string().datetime().optional(),
  publicMetadata: z.record(z.string(), z.any()).optional(),
});

export const setGlobalRoleSchema = z.object({
  userId: z.string().uuid(),
  role: z.enum(["customer","staff","manager","admin","superAdmin","deliver"]),
});

export const addRestaurantRoleSchema = z.object({
  restaurantId: z.string().uuid(),
  userId: z.string().uuid(),
  role: z.enum([
    "staff","manager","chef","cashier","security","cleaner","supervisor","sousChef","waiter","host",
  ]),
  hourlyRate: z.number().optional(),
});

export const removeRestaurantRoleSchema = z.object({
  restaurantId: z.string().uuid(),
  userId: z.string().uuid(),
});

// Dùng khi đồng bộ từ Supabase user
export const supabaseIdentitySchema = z.object({
  provider: z.string().min(1),
  id: z.string().optional(), // một số bản Supabase để ở identity_data.sub
  user_id: z.string().optional(),
  identity_data: z
    .object({
      sub: z.string().optional(),
      email: z.string().email().optional(),
      email_verified: z.boolean().optional(),
      name: z.string().optional(),
      full_name: z.string().optional(),
      picture: z.string().url().optional(),
    })
    .partial()
    .optional(),
});

export const syncFromSupabaseSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email().nullable().optional(),
  user_metadata: z
    .object({
      email: z.string().email().optional(),
      full_name: z.string().optional(),
      name: z.string().optional(),
      first_name: z.string().optional(),
      last_name: z.string().optional(),
      avatar_url: z.string().url().optional(),
    })
    .partial()
    .optional(),
  email_confirmed_at: z.string().datetime().nullable().optional(),
  identities: z.array(supabaseIdentitySchema).optional(),
  app_metadata: z.record(z.string(), z.any()).optional(),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type SetGlobalRoleInput = z.infer<typeof setGlobalRoleSchema>;
export type AddRestaurantRoleInput = z.infer<typeof addRestaurantRoleSchema>;
export type RemoveRestaurantRoleInput = z.infer<typeof removeRestaurantRoleSchema>;
export type SyncFromSupabaseInput = z.infer<typeof syncFromSupabaseSchema>;
