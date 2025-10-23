import { z } from "zod";

/** Helpers */
const DecimalLike = z.union([z.number(), z.string()]).refine((v) => {
  const n = typeof v === "string" ? Number(v) : v;
  return Number.isFinite(n);
}, { message: "Expected a finite number or numeric string" });

/** Enums (local) */
const UserStatus = z.enum(["active","inactive","banned","suspended","pendingVerification","locked","onLeave"]);
const UserActivityStatus = z.enum(["available","busy","doNotDisturb","away","offline","invisible"]);
const UserRole = z.enum(["customer","staff","manager","admin","superAdmin","delivery"]);
const ConversationType = z.enum(["support","feedback","complaint","inquiry"]);
const ConversationStatus = z.enum(["active","resolved","closed"]);
const MessageType = z.enum(["text","image","file","system"]);
const DevicePlatform = z.enum(["ios","android","web"]);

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

/* ================================================================================================================== */
/* ================================================================================================================== */
/* ================================================================================================================== */
/* ================================================================================================================== */
/* ================================================================================================================== */
/* ================================================================================================================== */
/* ================================================================================================================== */
/* ================================================================================================================== */
/* ================================================================================================================== */
/* ================================================================================================================== */

/** ===== User =====
 model User {
 id, username?, email, firstName?, lastName?, fullName?, phoneCode?, phoneNumber?, avatarUrl?,
 emailVerifiedAt?, phoneVerifiedAt?, status, role, activityStatus, isOnline, lastActivityAt?, lastSeenAt?,
 createdAt, updatedAt, dateOfBirth?, gender?, lastSignInAt?, publicMetadata?, privateMetadata?
 }
 */
export const UserSchema = z.object({
  id: z.string().uuid(),
  username: z.string().min(1).max(100).optional(),
  email: z.string().email(),
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  fullName: z.string().optional(),
  phoneCode: z.string().optional(),
  phoneNumber: z.string().optional(),
  avatarUrl: z.string().url().optional(),
  emailVerifiedAt: z.date().nullable().optional(),
  phoneVerifiedAt: z.date().nullable().optional(),
  status: UserStatus.default("active"),
  role: UserRole.default("customer"),
  activityStatus: UserActivityStatus.default("available"),
  isOnline: z.boolean().default(false),
  lastActivityAt: z.date().nullable().optional(),
  lastSeenAt: z.date().nullable().optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
  dateOfBirth: z.date().nullable().optional(),
  gender: z.string().optional(),
  lastSignInAt: z.date().nullable().optional(),
  publicMetadata: z.any().optional(),
  privateMetadata: z.any().optional(),
});

export const CreateUserSchema = z.object({
  id: z.string().uuid(), // từ Supabase auth
  email: z.string().email(),
  username: z.string().min(1).max(100).optional(),
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  fullName: z.string().optional(),
  phoneCode: z.string().optional(),
  phoneNumber: z.string().optional(),
  avatarUrl: z.string().url().optional(),
  status: UserStatus.optional(),
  role: UserRole.optional(),
  activityStatus: UserActivityStatus.optional(),
  emailVerifiedAt: z.date().optional(),
  phoneVerifiedAt: z.date().optional(),
  dateOfBirth: z.date().optional(),
  gender: z.string().optional(),
  publicMetadata: z.any().optional(),
  privateMetadata: z.any().optional(),
});

export const UpdateUserSchema = z.object({
  id: z.string().uuid(),
  username: z.string().min(1).max(100).optional(),
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  fullName: z.string().optional(),
  phoneCode: z.string().optional(),
  phoneNumber: z.string().optional(),
  avatarUrl: z.string().url().optional(),
  status: UserStatus.optional(),
  role: UserRole.optional(),
  activityStatus: UserActivityStatus.optional(),
  emailVerifiedAt: z.date().nullable().optional(),
  phoneVerifiedAt: z.date().nullable().optional(),
  dateOfBirth: z.date().nullable().optional(),
  gender: z.string().optional(),
  publicMetadata: z.any().optional(),
  privateMetadata: z.any().optional(),
});

/** ===== UserIdentity ===== */
const AuthProvider = z.enum(["google","facebook","apple","microsoft","email","phone"]);

export const UserIdentitySchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  provider: AuthProvider,
  providerUserId: z.string(),
  email: z.string().email().optional(),
  emailVerified: z.boolean().optional(),
  raw: z.any().optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export const CreateUserIdentitySchema = z.object({
  userId: z.string().uuid(),
  provider: AuthProvider,
  providerUserId: z.string(),
  email: z.string().email().optional(),
  emailVerified: z.boolean().optional(),
  raw: z.any().optional(),
});
export const UpdateUserIdentitySchema = z.object({
  id: z.string().uuid(),
  email: z.string().email().optional(),
  emailVerified: z.boolean().optional(),
  raw: z.any().optional(),
});

/** ===== Address ===== */
export const AddressSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  recipientName: z.string(),
  recipientPhone: z.string(),
  streetAddress: z.string(),
  ward: z.string().optional(),
  district: z.string(),
  city: z.string(),
  country: z.string().default("Vietnam"),
  lat: DecimalLike.nullable().optional(),
  lng: DecimalLike.nullable().optional(),
  tag: z.string().optional(),
  note: z.string().optional(),
  isDefault: z.boolean().default(false),
  createdAt: z.date(),
  updatedAt: z.date(),
});
export const CreateAddressSchema = z.object({
  userId: z.string().uuid(),
  recipientName: z.string(),
  recipientPhone: z.string(),
  streetAddress: z.string(),
  ward: z.string().optional(),
  district: z.string(),
  city: z.string(),
  country: z.string().default("Vietnam").optional(),
  lat: DecimalLike.optional(),
  lng: DecimalLike.optional(),
  tag: z.string().optional(),
  note: z.string().optional(),
  isDefault: z.boolean().optional(),
});
export const UpdateAddressSchema = z.object({
  id: z.string().uuid(),
  recipientName: z.string().optional(),
  recipientPhone: z.string().optional(),
  streetAddress: z.string().optional(),
  ward: z.string().optional(),
  district: z.string().optional(),
  city: z.string().optional(),
  country: z.string().optional(),
  lat: DecimalLike.nullable().optional(),
  lng: DecimalLike.nullable().optional(),
  tag: z.string().optional(),
  note: z.string().optional(),
  isDefault: z.boolean().optional(),
});

/** ===== Conversation / Message ===== */
export const ConversationSchema = z.object({
  id: z.string().uuid(),
  type: ConversationType.default("support"),
  customerId: z.string().uuid().nullable().optional(),
  restaurantId: z.string().uuid().nullable().optional(),
  staffId: z.string().uuid().nullable().optional(),
  title: z.string().optional(),
  status: ConversationStatus.default("active"),
  lastMessageAt: z.date().nullable().optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
});
export const CreateConversationSchema = z.object({
  type: ConversationType.optional(),
  customerId: z.string().uuid().optional(),
  restaurantId: z.string().uuid().optional(),
  staffId: z.string().uuid().optional(),
  title: z.string().optional(),
  status: ConversationStatus.optional(),
});
export const UpdateConversationSchema = z.object({
  id: z.string().uuid(),
  type: ConversationType.optional(),
  customerId: z.string().uuid().nullable().optional(),
  restaurantId: z.string().uuid().nullable().optional(),
  staffId: z.string().uuid().nullable().optional(),
  title: z.string().optional(),
  status: ConversationStatus.optional(),
  lastMessageAt: z.date().nullable().optional(),
});

export const MessageSchema = z.object({
  id: z.string().uuid(),
  conversationId: z.string().uuid(),
  senderId: z.string().uuid(),
  content: z.string(),
  messageType: MessageType.default("text"),
  attachments: z.array(z.string()).default([]),
  isRead: z.boolean().default(false),
  createdAt: z.date(),
});
export const CreateMessageSchema = z.object({
  conversationId: z.string().uuid(),
  senderId: z.string().uuid(),
  content: z.string().min(1),
  messageType: MessageType.optional(),
  attachments: z.array(z.string()).optional(),
});
export const UpdateMessageSchema = z.object({
  id: z.string().uuid(),
  content: z.string().optional(),
  messageType: MessageType.optional(),
  attachments: z.array(z.string()).optional(),
  isRead: z.boolean().optional(),
});

/** ===== DeviceToken ===== */
export const DeviceTokenSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  token: z.string(),
  platform: DevicePlatform,
  createdAt: z.date(),
  updatedAt: z.date(),
});
export const CreateDeviceTokenSchema = z.object({
  userId: z.string().uuid(),
  token: z.string().min(10),
  platform: DevicePlatform,
});
export const UpdateDeviceTokenSchema = z.object({
  id: z.string().uuid(),
  token: z.string().min(10).optional(),
  platform: DevicePlatform.optional(),
});
