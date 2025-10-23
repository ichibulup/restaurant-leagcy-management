import { z } from "zod";

const DecimalLike = z.union([z.number(), z.string()]).refine((v) => {
  const n = typeof v === "string" ? Number(v) : v;
  return Number.isFinite(n);
}, { message: "Expected a finite number or numeric string" });

/** ===== RetailProduct =====
 model RetailProduct {
 id, inventoryItemId, restaurantId?, name, slug, description?, imageUrls[], price, compareAtPrice?,
 isActive, stockQty?, createdAt, updatedAt
 }
 */
export const RetailProductSchema = z.object({
  id: z.string().uuid(),
  inventoryItemId: z.string().uuid(),
  restaurantId: z.string().uuid().nullable().optional(),
  name: z.string(),
  slug: z.string(),
  description: z.string().nullable().optional(),
  imageUrls: z.array(z.string()).default([]),
  price: DecimalLike,
  compareAtPrice: DecimalLike.nullable().optional(),
  isActive: z.boolean().default(true),
  stockQty: DecimalLike.nullable().optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
});
export const CreateRetailProductSchema = z.object({
  inventoryItemId: z.string().uuid(),
  restaurantId: z.string().uuid().optional(),
  name: z.string(),
  slug: z.string(),
  description: z.string().optional(),
  imageUrls: z.array(z.string().url()).optional(),
  price: z.union([z.number(), z.string()]),
  compareAtPrice: z.union([z.number(), z.string()]).optional(),
  isActive: z.boolean().optional(),
  stockQty: z.union([z.number(), z.string()]).optional(),
});
export const UpdateRetailProductSchema = z.object({
  id: z.string().uuid(),
  restaurantId: z.string().uuid().nullable().optional(),
  name: z.string().optional(),
  slug: z.string().optional(),
  description: z.string().nullable().optional(),
  imageUrls: z.array(z.string().url()).optional(),
  price: DecimalLike.optional(),
  compareAtPrice: DecimalLike.nullable().optional(),
  isActive: z.boolean().optional(),
  stockQty: DecimalLike.nullable().optional(),
});

/** ===== Asset (Supabase Storage reference) ===== */
export const AssetSchema = z.object({
  id: z.string().uuid(),
  bucket: z.string(),
  path: z.string(),
  mimeType: z.string().nullable().optional(),
  sizeBytes: z.number().int().min(0).nullable().optional(),
  createdBy: z.string().uuid().nullable().optional(),
  createdAt: z.date(),
});
export const CreateAssetSchema = z.object({
  bucket: z.string(),
  path: z.string(),
  mimeType: z.string().optional(),
  sizeBytes: z.number().int().min(0).optional(),
  createdBy: z.string().uuid().optional(),
});
export const UpdateAssetSchema = z.object({
  id: z.string().uuid(),
  path: z.string().optional(),
  mimeType: z.string().nullable().optional(),
  sizeBytes: z.number().int().min(0).nullable().optional(),
});
