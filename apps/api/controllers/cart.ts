import { z } from "zod";

/** Helper Decimal */
const DecimalLike = z.union([z.number(), z.string()]).refine((v) => {
  const n = typeof v === "string" ? Number(v) : v;
  return Number.isFinite(n);
}, { message: "Expected a finite number or numeric string" });

/** ===== Cart =====
 model Cart {
 id           String   @id @default(uuid())
 userId       String
 restaurantId String
 createdAt    DateTime @default(now())
 updatedAt    DateTime @updatedAt
 }
 */
export const CartSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  restaurantId: z.string().uuid(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export const CreateCartSchema = z.object({
  userId: z.string().uuid(),
  restaurantId: z.string().uuid(),
});

export const UpdateCartSchema = z.object({
  id: z.string().uuid(),
  // thường không có gì để update ngoài updatedAt do server set
});

/** ===== CartItem =====
 model CartItem {
 id              String   @id @default(uuid())
 cartId          String
 menuItemId      String?
 retailProductId String?
 quantity        Int      @default(1)
 unitPrice       Decimal  @db.Decimal(12, 2)
 notes           String?
 }
 — YÊU CẦU: XOR menuItemId / retailProductId
 */
export const CartItemSchema = z.object({
  id: z.string().uuid(),
  cartId: z.string().uuid(),
  menuItemId: z.string().uuid().optional(),
  retailProductId: z.string().uuid().optional(),
  quantity: z.number().int().min(1).default(1),
  unitPrice: DecimalLike,
  notes: z.string().optional(),
}).superRefine((val, ctx) => {
  const a = !!val.menuItemId;
  const b = !!val.retailProductId;
  if (a === b) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "CartItem must be either a MenuItem OR a RetailProduct",
      path: ["menuItemId","retailProductId"],
    });
  }
});

export const CreateCartItemSchema = z.object({
  cartId: z.string().uuid(),
  menuItemId: z.string().uuid().optional(),
  retailProductId: z.string().uuid().optional(),
  quantity: z.number().int().min(1).default(1).optional(),
  unitPrice: DecimalLike, // server thường override theo DB
  notes: z.string().optional(),
}).superRefine((val, ctx) => {
  const a = !!val.menuItemId;
  const b = !!val.retailProductId;
  if (a === b) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "CartItem must be either a MenuItem OR a RetailProduct",
      path: ["menuItemId","retailProductId"],
    });
  }
});

export const UpdateCartItemSchema = z.object({
  id: z.string().uuid(),
  quantity: z.number().int().min(1).optional(),
  unitPrice: DecimalLike.optional(),
  notes: z.string().optional(),
});

/** ===== CartItemOption =====
 model CartItemOption {
 id         String   @id @default(uuid())
 cartItemId String
 optionId   String
 priceDelta Decimal  @default(0) @db.Decimal(12, 2)
 }
 */
export const CartItemOptionSchema = z.object({
  id: z.string().uuid(),
  cartItemId: z.string().uuid(),
  optionId: z.string().uuid(),
  priceDelta: DecimalLike.default(0),
});

export const CreateCartItemOptionSchema = z.object({
  cartItemId: z.string().uuid(),
  optionId: z.string().uuid(),
  priceDelta: DecimalLike.default(0).optional(),
});

export const UpdateCartItemOptionSchema = z.object({
  id: z.string().uuid(),
  priceDelta: DecimalLike.optional(),
});
