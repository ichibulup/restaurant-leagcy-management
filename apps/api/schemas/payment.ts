import { z } from "zod";

const PaymentMethod = z.enum(["cash","card","bankTransfer","momo","zalopay","viettelpay","vnpay","shopeepay","paypal"]);
const PaymentStatus = z.enum(["pending","completed","failed","processing","cancelled","refunded"]);
const RefundStatus = z.enum(["processing","completed","failed","cancelled"]);
const PaymentIntentStatus = z.enum(["created","requiresAction","processing","succeeded","cancelled","failed"]);

const DecimalLike = z.union([z.number(), z.string()]).refine((v) => {
  const n = typeof v === "string" ? Number(v) : v;
  return Number.isFinite(n);
}, { message: "Expected a finite number or numeric string" });

/** ===== Payment ===== */
export const PaymentSchema = z.object({
  id: z.string().uuid(),
  orderId: z.string().uuid(),
  amount: DecimalLike,
  currency: z.string().default("VND"),
  method: PaymentMethod,
  status: PaymentStatus.default("pending"),
  provider: z.string().optional(),
  transactionId: z.string().nullable().optional(),
  gatewayResponse: z.any().optional(),
  processedAt: z.date().nullable().optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
  processedById: z.string().uuid().nullable().optional(),
});
export const CreatePaymentSchema = z.object({
  orderId: z.string().uuid(),
  amount: DecimalLike,
  currency: z.string().default("VND").optional(),
  method: PaymentMethod,
  status: PaymentStatus.optional(),
  provider: z.string().optional(),
  transactionId: z.string().optional(),
  gatewayResponse: z.any().optional(),
  processedAt: z.date().optional(),
  processedById: z.string().uuid().optional(),
});
export const UpdatePaymentSchema = z.object({
  id: z.string().uuid(),
  status: PaymentStatus.optional(),
  transactionId: z.string().nullable().optional(),
  gatewayResponse: z.any().optional(),
  processedAt: z.date().nullable().optional(),
});

/** ===== Refund ===== */
export const RefundSchema = z.object({
  id: z.string().uuid(),
  paymentId: z.string().uuid(),
  amount: DecimalLike,
  reason: z.string().optional(),
  status: RefundStatus.default("processing"),
  providerRef: z.string().nullable().optional(),
  createdAt: z.date(),
  processedAt: z.date().nullable().optional(),
});
export const CreateRefundSchema = z.object({
  paymentId: z.string().uuid(),
  amount: DecimalLike,
  reason: z.string().optional(),
  status: RefundStatus.optional(),
  providerRef: z.string().optional(),
  processedAt: z.date().optional(),
});
export const UpdateRefundSchema = z.object({
  id: z.string().uuid(),
  status: RefundStatus.optional(),
  processedAt: z.date().nullable().optional(),
  providerRef: z.string().nullable().optional(),
});

/** ===== PaymentIntent ===== */
export const PaymentIntentSchema = z.object({
  id: z.string().uuid(),
  orderId: z.string().uuid(),
  provider: z.string(),
  clientSecret: z.string().nullable().optional(),
  externalId: z.string().nullable().optional(),
  status: PaymentIntentStatus,
  metadata: z.any().optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
});
export const CreatePaymentIntentSchema = z.object({
  orderId: z.string().uuid(),
  provider: z.string().min(1),
  clientSecret: z.string().optional(),
  externalId: z.string().optional(),
  status: PaymentIntentStatus,
  metadata: z.any().optional(),
});
export const UpdatePaymentIntentSchema = z.object({
  id: z.string().uuid(),
  status: PaymentIntentStatus.optional(),
  clientSecret: z.string().nullable().optional(),
  externalId: z.string().nullable().optional(),
  metadata: z.any().optional(),
});


/** ===== TaxRate ===== */
export const TaxRateSchema = z.object({
  id: z.string().uuid(),
  restaurantId: z.string().uuid(),
  name: z.string(),
  ratePct: DecimalLike, // % e.g. "10"
  isActive: z.boolean().default(true),
  createdAt: z.date(),
  updatedAt: z.date(),
});
export const CreateTaxRateSchema = z.object({
  restaurantId: z.string().uuid(),
  name: z.string(),
  ratePct: DecimalLike,
  isActive: z.boolean().optional(),
});
export const UpdateTaxRateSchema = z.object({
  id: z.string().uuid(),
  name: z.string().optional(),
  ratePct: DecimalLike.optional(),
  isActive: z.boolean().optional(),
});

/** ===== OrderTax ===== */
export const OrderTaxSchema = z.object({
  id: z.string().uuid(),
  orderId: z.string().uuid(),
  taxRateId: z.string().uuid(),
  amount: DecimalLike,
});
export const CreateOrderTaxSchema = z.object({
  orderId: z.string().uuid(),
  taxRateId: z.string().uuid(),
  amount: DecimalLike,
});
export const UpdateOrderTaxSchema = z.object({
  id: z.string().uuid(),
  amount: DecimalLike.optional(),
});
