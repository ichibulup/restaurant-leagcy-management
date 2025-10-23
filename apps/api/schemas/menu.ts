import { z } from "zod";

/** Helper cho Decimal */
const DecimalLike = z.union([z.number(), z.string()]).refine((v) => {
  const n = typeof v === "string" ? Number(v) : v;
  return Number.isFinite(n);
}, { message: "Expected a finite number or numeric string" });

/** ===== Menu =====
 model Menu {
 id           String   @id @default(uuid())
 restaurantId String
 name         String
 description  String?
 isActive     Boolean  @default(true)
 displayOrder Int      @default(0)
 imageUrl     String?
 createdAt    DateTime @default(now())
 updatedAt    DateTime @updatedAt
 }
 */
export const MenuSchema = z.object({
  id: z.string().uuid(),
  restaurantId: z.string().uuid(),
  name: z.string().min(1).max(120),
  description: z.string().optional(),
  isActive: z.boolean().default(true),
  displayOrder: z.number().int().min(0).default(0),
  imageUrl: z.string().url().optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export const CreateMenuSchema = z.object({
  restaurantId: z.string().uuid(),
  name: z.string().min(1).max(120),
  description: z.string().optional(),
  isActive: z.boolean().default(true).optional(),
  displayOrder: z.number().int().min(0).default(0).optional(),
  imageUrl: z.string().url().optional(),
});

export const UpdateMenuSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1).max(120).optional(),
  description: z.string().optional(),
  isActive: z.boolean().optional(),
  displayOrder: z.number().int().min(0).optional(),
  imageUrl: z.string().url().optional(),
});

/** ===== MenuItem =====
 model MenuItem {
 id              String   @id @default(uuid())
 restaurantId    String
 menuId          String
 categoryId      String?
 slug            String?
 name            String
 description     String?
 price           Decimal  @db.Decimal(12, 2)
 imageUrl        String?
 isAvailable     Boolean  @default(true)
 displayOrder    Int      @default(0)
 isFeatured      Boolean  @default(false)
 allergens       String[]
 calories        Int?
 dietaryInfo     String[]
 preparationTime Int?
 deletedAt       DateTime?
 createdAt       DateTime @default(now())
 updatedAt       DateTime @updatedAt
 }
 */
export const MenuItemSchema = z.object({
  id: z.string().uuid(),
  restaurantId: z.string().uuid(),
  menuId: z.string().uuid(),
  categoryId: z.string().uuid().optional(),
  slug: z.string().optional(),
  name: z.string().min(1).max(200),
  description: z.string().optional(),
  price: DecimalLike,
  imageUrl: z.string().url().optional(),
  isAvailable: z.boolean().default(true),
  displayOrder: z.number().int().min(0).default(0),
  isFeatured: z.boolean().default(false),
  allergens: z.array(z.string()).default([]),
  calories: z.number().int().min(0).optional(),
  dietaryInfo: z.array(z.string()).default([]),
  preparationTime: z.number().int().min(0).optional(),
  deletedAt: z.date().nullable().optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export const CreateMenuItemSchema = z.object({
  restaurantId: z.string().uuid(),
  menuId: z.string().uuid(),
  categoryId: z.string().uuid().optional(),
  slug: z.string().optional(),
  name: z.string().min(1).max(200),
  description: z.string().optional(),
  price: DecimalLike,
  imageUrl: z.string().url().optional(),
  isAvailable: z.boolean().default(true).optional(),
  displayOrder: z.number().int().min(0).default(0).optional(),
  isFeatured: z.boolean().default(false).optional(),
  allergens: z.array(z.string()).optional(),
  calories: z.number().int().min(0).optional(),
  dietaryInfo: z.array(z.string()).optional(),
  preparationTime: z.number().int().min(0).optional(),
});

export const UpdateMenuItemSchema = z.object({
  id: z.string().uuid(),
  menuId: z.string().uuid().optional(),
  categoryId: z.string().uuid().optional(),
  slug: z.string().optional(),
  name: z.string().min(1).max(200).optional(),
  description: z.string().optional(),
  price: DecimalLike.optional(),
  imageUrl: z.string().url().optional(),
  isAvailable: z.boolean().optional(),
  displayOrder: z.number().int().min(0).optional(),
  isFeatured: z.boolean().optional(),
  allergens: z.array(z.string()).optional(),
  calories: z.number().int().min(0).optional(),
  dietaryInfo: z.array(z.string()).optional(),
  preparationTime: z.number().int().min(0).optional(),
  deletedAt: z.date().nullable().optional(),
});

/** ===== OptionGroup / Option / MenuItemOptionGroup =====
 model OptionGroup { id, restaurantId, name, required?, minSelect?, maxSelect?, displayOrder, isActive, ... }
 model Option      { id, groupId, name, priceDelta, isAvailable, displayOrder, ... }
 model MenuItemOptionGroup { id, menuItemId, groupId, displayOrder }
 */
export const OptionGroupSchema = z.object({
  id: z.string().uuid(),
  restaurantId: z.string().uuid(),
  name: z.string().min(1).max(120),
  required: z.boolean().default(false),
  minSelect: z.number().int().min(0).nullable().optional(),
  maxSelect: z.number().int().min(0).nullable().optional(),
  displayOrder: z.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export const CreateOptionGroupSchema = z.object({
  restaurantId: z.string().uuid(),
  name: z.string().min(1).max(120),
  required: z.boolean().default(false).optional(),
  minSelect: z.number().int().min(0).optional(),
  maxSelect: z.number().int().min(0).optional(),
  displayOrder: z.number().int().min(0).default(0).optional(),
  isActive: z.boolean().default(true).optional(),
});

export const UpdateOptionGroupSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1).max(120).optional(),
  required: z.boolean().optional(),
  minSelect: z.number().int().min(0).optional(),
  maxSelect: z.number().int().min(0).optional(),
  displayOrder: z.number().int().min(0).optional(),
  isActive: z.boolean().optional(),
});

export const OptionSchema = z.object({
  id: z.string().uuid(),
  groupId: z.string().uuid(),
  name: z.string().min(1).max(120),
  priceDelta: DecimalLike.default(0),
  isAvailable: z.boolean().default(true),
  displayOrder: z.number().int().min(0).default(0),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export const CreateOptionSchema = z.object({
  groupId: z.string().uuid(),
  name: z.string().min(1).max(120),
  priceDelta: DecimalLike.default(0).optional(),
  isAvailable: z.boolean().default(true).optional(),
  displayOrder: z.number().int().min(0).default(0).optional(),
});

export const UpdateOptionSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1).max(120).optional(),
  priceDelta: DecimalLike.optional(),
  isAvailable: z.boolean().optional(),
  displayOrder: z.number().int().min(0).optional(),
});

export const MenuItemOptionGroupSchema = z.object({
  id: z.string().uuid(),
  menuItemId: z.string().uuid(),
  groupId: z.string().uuid(),
  displayOrder: z.number().int().min(0).default(0),
});

export const CreateMenuItemOptionGroupSchema = z.object({
  menuItemId: z.string().uuid(),
  groupId: z.string().uuid(),
  displayOrder: z.number().int().min(0).default(0).optional(),
});

export const UpdateMenuItemOptionGroupSchema = z.object({
  id: z.string().uuid(),
  displayOrder: z.number().int().min(0).optional(),
});

/** ===== Recipe / RecipeIngredient =====
 model Recipe { id, menuItemId, name, description?, instructions?, cookTime?, prepTime?, servingSize?, ... }
 model RecipeIngredient { id, recipeId, inventoryItemId, quantity Decimal, unit, notes? }
 */
export const RecipeSchema = z.object({
  id: z.string().uuid(),
  menuItemId: z.string().uuid(),
  name: z.string().min(1).max(200),
  description: z.string().optional(),
  instructions: z.string().optional(),
  cookTime: z.number().int().min(0).nullable().optional(),
  prepTime: z.number().int().min(0).nullable().optional(),
  servingSize: z.number().int().min(1).nullable().optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export const CreateRecipeSchema = z.object({
  menuItemId: z.string().uuid(),
  name: z.string().min(1).max(200),
  description: z.string().optional(),
  instructions: z.string().optional(),
  cookTime: z.number().int().min(0).optional(),
  prepTime: z.number().int().min(0).optional(),
  servingSize: z.number().int().min(1).optional(),
});

export const UpdateRecipeSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1).max(200).optional(),
  description: z.string().optional(),
  instructions: z.string().optional(),
  cookTime: z.number().int().min(0).optional(),
  prepTime: z.number().int().min(0).optional(),
  servingSize: z.number().int().min(1).optional(),
});

export const RecipeIngredientSchema = z.object({
  id: z.string().uuid(),
  recipeId: z.string().uuid(),
  inventoryItemId: z.string().uuid(),
  quantity: DecimalLike,
  unit: z.string().min(1).max(50),
  notes: z.string().optional(),
});

export const CreateRecipeIngredientSchema = z.object({
  recipeId: z.string().uuid(),
  inventoryItemId: z.string().uuid(),
  quantity: DecimalLike,
  unit: z.string().min(1).max(50),
  notes: z.string().optional(),
});

export const UpdateRecipeIngredientSchema = z.object({
  id: z.string().uuid(),
  quantity: DecimalLike.optional(),
  unit: z.string().min(1).max(50).optional(),
  notes: z.string().optional(),
});


export type CreateMenu = z.infer<typeof CreateMenuSchema>;
export type UpdateMenu = z.infer<typeof UpdateMenuSchema>;
export type MenuQuery = z.infer<typeof MenuSchema>;
