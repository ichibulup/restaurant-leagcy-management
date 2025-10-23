import { z } from "zod";

const NotificationType = z.enum([
  "orderCreated","orderConfirmed","orderPreparing","orderReady","orderDelivered","orderCancelled",
  "orderPaymentSuccess","orderPaymentFailed","reservationCreated","reservationConfirmed","reservationCancelled",
  "reservationReminder","shiftAssigned","shiftReminder","scheduleUpdated","attendanceReminder","newReview",
  "lowInventory","menuUpdated","promotionCreated","voucherExpiresSoon","memberJoined","memberLeft","roleChanged",
  "organizationUpdated","systemMaintenance","featureAnnouncement","securityAlert","newMessage","conversationStarted"
]);
const NotificationPriority = z.enum(["low","medium","high","urgent"]);
const NotificationStatus = z.enum(["unread","read","archived"]);
const AuditAction = z.enum([
  "create","update","delete","login","logout","export","import","approve","reject","cancel",
  "checkIn","checkOut","assign","unassign","activate","deactivate"
]);

/** ===== Notification ===== */
export const NotificationSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  title: z.string(),
  message: z.string(),
  type: NotificationType,
  priority: NotificationPriority.default("medium"),
  status: NotificationStatus.default("unread"),
  relatedId: z.string().nullable().optional(),
  relatedType: z.string().nullable().optional(),
  actionUrl: z.string().url().nullable().optional(),
  metadata: z.any().nullable().optional(),
  readAt: z.date().nullable().optional(),
  scheduledAt: z.date().nullable().optional(),
  expiresAt: z.date().nullable().optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
});
export const CreateNotificationSchema = z.object({
  userId: z.string().uuid(),
  title: z.string(),
  message: z.string(),
  type: NotificationType,
  priority: NotificationPriority.optional(),
  status: NotificationStatus.optional(),
  relatedId: z.string().optional(),
  relatedType: z.string().optional(),
  actionUrl: z.string().url().optional(),
  metadata: z.any().optional(),
  scheduledAt: z.date().optional(),
  expiresAt: z.date().optional(),
});
export const UpdateNotificationSchema = z.object({
  id: z.string().uuid(),
  title: z.string().optional(),
  message: z.string().optional(),
  type: NotificationType.optional(),
  priority: NotificationPriority.optional(),
  status: NotificationStatus.optional(),
  relatedId: z.string().nullable().optional(),
  relatedType: z.string().nullable().optional(),
  actionUrl: z.string().url().nullable().optional(),
  metadata: z.any().nullable().optional(),
  readAt: z.date().nullable().optional(),
  scheduledAt: z.date().nullable().optional(),
  expiresAt: z.date().nullable().optional(),
});

/** ===== SystemConfig ===== */
export const SystemConfigSchema = z.object({
  id: z.string().uuid(),
  configKey: z.string(),
  configValue: z.any(),
  description: z.string().nullable().optional(),
  isActive: z.boolean().default(true),
  createdAt: z.date(),
  updatedAt: z.date(),
});
export const CreateSystemConfigSchema = z.object({
  configKey: z.string(),
  configValue: z.any(),
  description: z.string().optional(),
  isActive: z.boolean().optional(),
});
export const UpdateSystemConfigSchema = z.object({
  id: z.string().uuid(),
  configKey: z.string().optional(),
  configValue: z.any().optional(),
  description: z.string().nullable().optional(),
  isActive: z.boolean().optional(),
});

/** ===== AuditLog ===== */
export const AuditLogSchema = z.object({
  id: z.string().uuid(),
  tableName: z.string(),
  recordId: z.string(),
  action: AuditAction,
  oldValues: z.any().nullable().optional(),
  newValues: z.any().nullable().optional(),
  userId: z.string().uuid().nullable().optional(),
  ipAddress: z.string().nullable().optional(),
  userAgent: z.string().nullable().optional(),
  createdAt: z.date(),
});
export const CreateAuditLogSchema = z.object({
  tableName: z.string(),
  recordId: z.string(),
  action: AuditAction,
  oldValues: z.any().optional(),
  newValues: z.any().optional(),
  userId: z.string().uuid().optional(),
  ipAddress: z.string().optional(),
  userAgent: z.string().optional(),
});
