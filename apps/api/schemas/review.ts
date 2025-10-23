import { z } from "zod";

const ReviewStatus = z.enum(["active","hidden","flagged","deleted"]);
const PromotionType = z.enum(["percentage","fixedAmount","buyOneGetOne","comboDeal","happyHour","seasonal"]);
const VoucherDiscountType = z.enum(["percentage","fixedAmount"]);

const DecimalLike = z.union([z.number(), z.string()]).refine((v) => {
  const n = typeof v === "string" ? Number(v) : v;
  return Number.isFinite(n);
}, { message: "Expected a finite number or numeric string" });

/** ===== Review ===== */
export const ReviewSchema = z.object({
  id: z.string().uuid(),
  customerId: z.string().uuid(),
  restaurantId: z.string().uuid().nullable().optional(),
  orderId: z.string().uuid().nullable().optional(),
  menuItemId: z.string().uuid().nullable().optional(),
  rating: z.number().int().min(1).max(5),
  title: z.string().optional(),
  content: z.string().optional(),
  photos: z.array(z.string()).default([]),
  status: ReviewStatus.default("active"),
  response: z.string().nullable().optional(),
  respondedAt: z.date().nullable().optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
});
export const CreateReviewSchema = z.object({
  customerId: z.string().uuid(),
  restaurantId: z.string().uuid().optional(),
  orderId: z.string().uuid().optional(),
  menuItemId: z.string().uuid().optional(),
  rating: z.number().int().min(1).max(5),
  title: z.string().optional(),
  content: z.string().optional(),
  photos: z.array(z.string()).optional(),
  status: ReviewStatus.optional(),
});
export const UpdateReviewSchema = z.object({
  id: z.string().uuid(),
  rating: z.number().int().min(1).max(5).optional(),
  title: z.string().optional(),
  content: z.string().optional(),
  photos: z.array(z.string()).optional(),
  status: ReviewStatus.optional(),
  response: z.string().nullable().optional(),
  respondedAt: z.date().nullable().optional(),
});

/** ===== Voucher / VoucherUsage ===== */
export const VoucherSchema = z.object({
  id: z.string().uuid(),
  code: z.string(),
  name: z.string(),
  description: z.string().optional(),
  discountType: VoucherDiscountType,
  discountValue: DecimalLike,
  minOrderValue: DecimalLike.nullable().optional(),
  maxDiscount: DecimalLike.nullable().optional(),
  restaurantId: z.string().uuid().nullable().optional(),
  startDate: z.date(),
  endDate: z.date(),
  usageLimit: z.number().int().nullable().optional(),
  usedCount: z.number().int().default(0),
  isActive: z.boolean().default(true),
  createdAt: z.date(),
  updatedAt: z.date(),
});
export const CreateVoucherSchema = z.object({
  code: z.string().min(2),
  name: z.string().min(1),
  description: z.string().optional(),
  discountType: VoucherDiscountType,
  discountValue: DecimalLike,
  minOrderValue: DecimalLike.optional(),
  maxDiscount: DecimalLike.optional(),
  restaurantId: z.string().uuid().optional(),
  startDate: z.date(),
  endDate: z.date(),
  usageLimit: z.number().int().min(0).optional(),
  isActive: z.boolean().optional(),
});
export const UpdateVoucherSchema = z.object({
  id: z.string().uuid(),
  name: z.string().optional(),
  description: z.string().optional(),
  discountType: VoucherDiscountType.optional(),
  discountValue: DecimalLike.optional(),
  minOrderValue: DecimalLike.nullable().optional(),
  maxDiscount: DecimalLike.nullable().optional(),
  restaurantId: z.string().uuid().nullable().optional(),
  startDate: z.date().optional(),
  endDate: z.date().optional(),
  usageLimit: z.number().int().nullable().optional(),
  isActive: z.boolean().optional(),
});

export const VoucherUsageSchema = z.object({
  id: z.string().uuid(),
  voucherId: z.string().uuid(),
  userId: z.string().uuid(),
  orderId: z.string().uuid().nullable().optional(),
  usedAt: z.date(),
});
export const CreateVoucherUsageSchema = z.object({
  voucherId: z.string().uuid(),
  userId: z.string().uuid(),
  orderId: z.string().uuid().optional(),
  usedAt: z.date().optional(),
});

/** ===== Promotion / PromotionMenuItem ===== */
export const PromotionSchema = z.object({
  id: z.string().uuid(),
  restaurantId: z.string().uuid(),
  name: z.string(),
  description: z.string().optional(),
  type: PromotionType,
  discountValue: DecimalLike,
  conditions: z.any().optional(),
  timeRestrictions: z.any().optional(),
  isActive: z.boolean().default(true),
  startDate: z.date(),
  endDate: z.date(),
  createdAt: z.date(),
  updatedAt: z.date(),
});
export const CreatePromotionSchema = z.object({
  restaurantId: z.string().uuid(),
  name: z.string(),
  description: z.string().optional(),
  type: PromotionType,
  discountValue: DecimalLike,
  conditions: z.any().optional(),
  timeRestrictions: z.any().optional(),
  isActive: z.boolean().optional(),
  startDate: z.date(),
  endDate: z.date(),
  menuItems: z.array(z.string().uuid()).optional(),
});
export const UpdatePromotionSchema = z.object({
  id: z.string().uuid(),
  name: z.string().optional(),
  description: z.string().optional(),
  type: PromotionType.optional(),
  discountValue: DecimalLike.optional(),
  conditions: z.any().optional(),
  timeRestrictions: z.any().optional(),
  isActive: z.boolean().optional(),
  startDate: z.date().optional(),
  endDate: z.date().optional(),
});

export const PromotionMenuItemSchema = z.object({
  id: z.string().uuid(),
  promotionId: z.string().uuid(),
  menuItemId: z.string().uuid(),
});
export const CreatePromotionMenuItemSchema = z.object({
  promotionId: z.string().uuid(),
  menuItemId: z.string().uuid(),
});
