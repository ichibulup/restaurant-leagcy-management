import { z } from "zod";

/** Enums */
const OrderType = z.enum(["dineIn","takeaway","delivery"]);
const OrderStatus = z.enum(["pending","confirmed","preparing","ready","served","completed","cancelled"]);
const PaymentStatus = z.enum(["pending","completed","failed","processing","cancelled","refunded"]);
const CookingStatus = z.enum(["pending","preparing","cooking","ready","served","cancelled"]);

/** Helpers */
const DecimalLike = z.union([z.number(), z.string()]).refine((v) => {
  const n = typeof v === "string" ? Number(v) : v;
  return Number.isFinite(n);
}, { message: "Expected a finite number or numeric string" });

/** ===== Order ===== */
export const OrderSchema = z.object({
  id: z.string().uuid(),
  orderCode: z.string(),
  restaurantId: z.string().uuid(),
  customerId: z.string().uuid(),
  addressId: z.string().uuid().nullable().optional(),
  orderType: OrderType.default("dineIn"),
  status: OrderStatus.default("pending"),
  paymentStatus: PaymentStatus.default("pending"),
  totalAmount: DecimalLike,
  discountAmount: DecimalLike.default(0),
  taxAmount: DecimalLike.default(0),
  serviceCharge: DecimalLike.default(0),
  tipAmount: DecimalLike.default(0),
  deliveryFee: DecimalLike.default(0),
  finalAmount: DecimalLike,
  currency: z.string().default("VND"),
  estimatedTime: z.number().int().nullable().optional(),
  estimatedTimeReadyAt: z.date().nullable().optional(),
  promisedAt: z.date().nullable().optional(),
  deliveredAt: z.date().nullable().optional(),
  notes: z.string().optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
  deliveryZoneId: z.string().uuid().nullable().optional(),
  deliveryNotes: z.string().optional(),
  deliveryRating: z.number().int().min(1).max(5).nullable().optional(),
});
export const CreateOrderSchema = z.object({
  restaurantId: z.string().uuid(),
  customerId: z.string().uuid(),
  addressId: z.string().uuid().optional(),
  orderType: OrderType.optional(),
  status: OrderStatus.optional(),
  items: z.array(z.object({
    menuItemId: z.string().uuid(),
    quantity: z.number().int().min(1),
    unitPrice: DecimalLike,
    specialInstructions: z.string().optional(),
    options: z.array(z.object({
      optionId: z.string().uuid(),
      priceDelta: DecimalLike.optional(),
    })).optional(),
  })).min(1),
  notes: z.string().optional(),
  tipAmount: DecimalLike.optional(),
  serviceCharge: DecimalLike.optional(),
  voucherCodes: z.array(z.string()).optional(),
});
export const UpdateOrderSchema = z.object({
  id: z.string().uuid(),
  status: OrderStatus.optional(),
  paymentStatus: PaymentStatus.optional(),
  addressId: z.string().uuid().nullable().optional(),
  notes: z.string().optional(),
  deliveredAt: z.date().nullable().optional(),
});

/** ===== OrderItem ===== */
export const OrderItemSchema = z.object({
  id: z.string().uuid(),
  orderId: z.string().uuid(),
  menuItemId: z.string().uuid(),
  quantity: z.number().int(),
  unitPrice: DecimalLike,
  totalPrice: DecimalLike,
  cookingStatus: CookingStatus.default("pending"),
  preparedAt: z.date().nullable().optional(),
  servedAt: z.date().nullable().optional(),
  specialInstructions: z.string().optional(),
  createdAt: z.date(),
});
export const CreateOrderItemSchema = z.object({
  orderId: z.string().uuid(),
  menuItemId: z.string().uuid(),
  quantity: z.number().int().min(1),
  unitPrice: DecimalLike,
  specialInstructions: z.string().optional(),
});
export const UpdateOrderItemSchema = z.object({
  id: z.string().uuid(),
  quantity: z.number().int().min(1).optional(),
  unitPrice: DecimalLike.optional(),
  cookingStatus: CookingStatus.optional(),
  preparedAt: z.date().nullable().optional(),
  servedAt: z.date().nullable().optional(),
  specialInstructions: z.string().optional(),
});

/** ===== OrderItemOption ===== */
export const OrderItemOptionSchema = z.object({
  id: z.string().uuid(),
  orderItemId: z.string().uuid(),
  optionId: z.string().uuid(),
  priceDelta: DecimalLike.default(0),
});
export const CreateOrderItemOptionSchema = z.object({
  orderItemId: z.string().uuid(),
  optionId: z.string().uuid(),
  priceDelta: DecimalLike.optional(),
});
export const UpdateOrderItemOptionSchema = z.object({
  id: z.string().uuid(),
  priceDelta: DecimalLike.optional(),
});

/** ===== OrderStatusHistory ===== */
export const OrderStatusHistorySchema = z.object({
  id: z.string().uuid(),
  orderId: z.string().uuid(),
  status: OrderStatus,
  changedByUserId: z.string().uuid().nullable().optional(),
  notes: z.string().optional(),
  createdAt: z.date(),
});
export const CreateOrderStatusHistorySchema = z.object({
  orderId: z.string().uuid(),
  status: OrderStatus,
  changedByUserId: z.string().uuid().optional(),
  notes: z.string().optional(),
});
