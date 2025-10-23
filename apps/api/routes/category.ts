import { z } from "zod";

/** ===== Category (khớp Prisma: camelCase) =====
 model Category {
 id           String   @id @default(uuid())
 name         String
 slug         String   @unique
 description  String?
 displayOrder Int      @default(0)
 imageUrl     String?
 isActive     Boolean  @default(true)
 parentId     String?
 deletedAt    DateTime?
 createdAt    DateTime @default(now())
 updatedAt    DateTime @updatedAt
 }
 */

// Base row (đọc từ DB)
export const CategorySchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1).max(100),
  slug: z.string().min(1).max(120).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  description: z.string().optional(),
  displayOrder: z.number().int().min(0).default(0),
  imageUrl: z.string().url().optional(),
  isActive: z.boolean().default(true),
  parentId: z.string().uuid().optional(),
  deletedAt: z.date().nullable().optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

// Create (payload từ client)
export const CreateCategorySchema = z.object({
  name: z.string().min(1).max(100),
  slug: z.string().min(1).max(120).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  description: z.string().optional(),
  displayOrder: z.number().int().min(0).default(0).optional(),
  imageUrl: z.string().url().optional(),
  isActive: z.boolean().default(true).optional(),
  parentId: z.string().uuid().optional(),
});

// Update (partial)
export const UpdateCategorySchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1).max(100).optional(),
  slug: z.string().min(1).max(120).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).optional(),
  description: z.string().optional(),
  displayOrder: z.number().int().min(0).optional(),
  imageUrl: z.string().url().optional(),
  isActive: z.boolean().optional(),
  parentId: z.string().uuid().optional(),
  deletedAt: z.date().nullable().optional(),
});

// Query tiện dụng
export const CategoryQuerySchema = z.object({
  parentId: z.string().uuid().optional(),
  isActive: z.boolean().optional(),
  name: z.string().optional(),
  slug: z.string().optional(),
  page: z.number().int().positive().default(1).optional(),
  limit: z.number().int().positive().max(100).default(10).optional(),
  sortBy: z.enum(["createdAt", "name", "displayOrder", "updatedAt"]).default("displayOrder").optional(),
  sortOrder: z.enum(["asc", "desc"]).default("asc").optional(),
  includeChildren: z.boolean().default(false).optional(),
  includeParent: z.boolean().default(false).optional(),
});

export type Category = z.infer<typeof CategorySchema>;
export type CreateCategory = z.infer<typeof CreateCategorySchema>;
export type UpdateCategory = z.infer<typeof UpdateCategorySchema>;
export type CategoryQuery = z.infer<typeof CategoryQuerySchema>;
