import { z } from "zod";

/** Enums */
const InventoryUnit = z.enum([
  "kg","gram","liter","ml","piece","box","bag","bottle","can","pack","dozen","case","carton","pallet",
  "meter","cm","inch","foot","yard","gallon","quart","pint","cup","tablespoon","teaspoon","ounce","pound","ton","other"
]);
const InventoryTransactionType = z.enum(["purchase","usage","adjustment","waste","return","transfer"]);
const SupplierStatus = z.enum(["active","inactive","suspended","blacklisted"]);
const PurchaseOrderStatus = z.enum(["draft","sent","confirmed","partiallyReceived","received","cancelled"]);

/** Helpers */
const DecimalLike = z.union([z.number(), z.string()]).refine((v) => {
  const n = typeof v === "string" ? Number(v) : v;
  return Number.isFinite(n);
}, { message: "Expected a finite number or numeric string" });

/** ===== Warehouse ===== */
export const WarehouseSchema = z.object({
  id: z.string().uuid(),
  restaurantId: z.string().uuid(),
  name: z.string(),
  address: z.string().nullable().optional(),
  contactName: z.string().nullable().optional(),
  contactPhone: z.string().nullable().optional(),
  isActive: z.boolean().default(true),
  createdAt: z.date(),
  updatedAt: z.date(),
});
export const CreateWarehouseSchema = z.object({
  restaurantId: z.string().uuid(),
  name: z.string(),
  address: z.string().optional(),
  contactName: z.string().optional(),
  contactPhone: z.string().optional(),
  isActive: z.boolean().optional(),
});
export const UpdateWarehouseSchema = z.object({
  id: z.string().uuid(),
  name: z.string().optional(),
  address: z.string().nullable().optional(),
  contactName: z.string().nullable().optional(),
  contactPhone: z.string().nullable().optional(),
  isActive: z.boolean().optional(),
});

/** ===== InventoryItem ===== */
export const InventoryItemSchema = z.object({
  id: z.string().uuid(),
  restaurantId: z.string().uuid(),
  name: z.string(),
  description: z.string().nullable().optional(),
  unit: InventoryUnit.default("kg"),
  quantity: DecimalLike,
  minQuantity: DecimalLike.nullable().optional(),
  maxQuantity: DecimalLike.nullable().optional(),
  expiryDate: z.date().nullable().optional(),
  supplierName: z.string().nullable().optional(),
  unitCost: DecimalLike.nullable().optional(),
  sku: z.string().nullable().optional(),
  barcode: z.string().nullable().optional(),
  deletedAt: z.date().nullable().optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
});
export const CreateInventoryItemSchema = z.object({
  restaurantId: z.string().uuid(),
  name: z.string(),
  description: z.string().optional(),
  unit: InventoryUnit.optional(),
  quantity: DecimalLike,
  minQuantity: DecimalLike.optional(),
  maxQuantity: DecimalLike.optional(),
  expiryDate: z.date().optional(),
  supplierName: z.string().optional(),
  unitCost: DecimalLike.optional(),
  sku: z.string().optional(),
  barcode: z.string().optional(),
});
export const UpdateInventoryItemSchema = z.object({
  id: z.string().uuid(),
  name: z.string().optional(),
  description: z.string().nullable().optional(),
  unit: InventoryUnit.optional(),
  quantity: DecimalLike.optional(),
  minQuantity: DecimalLike.nullable().optional(),
  maxQuantity: DecimalLike.nullable().optional(),
  expiryDate: z.date().nullable().optional(),
  supplierName: z.string().nullable().optional(),
  unitCost: DecimalLike.nullable().optional(),
  sku: z.string().nullable().optional(),
  barcode: z.string().nullable().optional(),
  deletedAt: z.date().nullable().optional(),
});

/** ===== InventoryTransaction ===== */
export const InventoryTransactionSchema = z.object({
  id: z.string().uuid(),
  restaurantId: z.string().uuid(),
  inventoryItemId: z.string().uuid(),
  type: InventoryTransactionType,
  quantity: DecimalLike,
  totalCost: DecimalLike.nullable().optional(),
  unitCost: DecimalLike.nullable().optional(),
  invoiceNumber: z.string().nullable().optional(),
  supplierName: z.string().nullable().optional(),
  notes: z.string().nullable().optional(),
  createdAt: z.date(),
});
export const CreateInventoryTransactionSchema = z.object({
  restaurantId: z.string().uuid(),
  inventoryItemId: z.string().uuid(),
  type: InventoryTransactionType,
  quantity: DecimalLike,
  totalCost: DecimalLike.optional(),
  unitCost: DecimalLike.optional(),
  invoiceNumber: z.string().optional(),
  supplierName: z.string().optional(),
  notes: z.string().optional(),
});

/** ===== InventoryBalance ===== */
export const InventoryBalanceSchema = z.object({
  id: z.string().uuid(),
  restaurantId: z.string().uuid(),
  warehouseId: z.string().uuid(),
  inventoryItemId: z.string().uuid(),
  balanceDate: z.date(),
  openingBalance: DecimalLike,
  receivedQty: DecimalLike.default(0),
  issuedQty: DecimalLike.default(0),
  adjustedQty: DecimalLike.default(0),
  closingBalance: DecimalLike,
  createdAt: z.date(),
  updatedAt: z.date(),
});

/** ===== Supplier / SupplierItem ===== */
export const SupplierSchema = z.object({
  id: z.string().uuid(),
  restaurantId: z.string().uuid(),
  name: z.string(),
  contactPerson: z.string().nullable().optional(),
  email: z.string().email().nullable().optional(),
  phone: z.string().nullable().optional(),
  address: z.string().nullable().optional(),
  taxCode: z.string().nullable().optional(),
  paymentTerms: z.string().nullable().optional(),
  rating: DecimalLike.nullable().optional(),
  status: SupplierStatus.default("active"),
  createdAt: z.date(),
  updatedAt: z.date(),
});
export const CreateSupplierSchema = z.object({
  restaurantId: z.string().uuid(),
  name: z.string(),
  contactPerson: z.string().optional(),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  address: z.string().optional(),
  taxCode: z.string().optional(),
  paymentTerms: z.string().optional(),
  rating: DecimalLike.optional(),
  status: SupplierStatus.optional(),
});
export const UpdateSupplierSchema = z.object({
  id: z.string().uuid(),
  name: z.string().optional(),
  contactPerson: z.string().nullable().optional(),
  email: z.string().email().nullable().optional(),
  phone: z.string().nullable().optional(),
  address: z.string().nullable().optional(),
  taxCode: z.string().nullable().optional(),
  paymentTerms: z.string().nullable().optional(),
  rating: DecimalLike.nullable().optional(),
  status: SupplierStatus.optional(),
});

export const SupplierItemSchema = z.object({
  id: z.string().uuid(),
  supplierId: z.string().uuid(),
  inventoryItemId: z.string().uuid(),
  supplierSku: z.string().nullable().optional(),
  unitPrice: DecimalLike,
  minOrderQty: DecimalLike.nullable().optional(),
  leadTimeDays: z.number().int().min(0).nullable().optional(),
  isPreferred: z.boolean().default(false),
  createdAt: z.date(),
  updatedAt: z.date(),
});
export const CreateSupplierItemSchema = z.object({
  supplierId: z.string().uuid(),
  inventoryItemId: z.string().uuid(),
  supplierSku: z.string().optional(),
  unitPrice: DecimalLike,
  minOrderQty: DecimalLike.optional(),
  leadTimeDays: z.number().int().min(0).optional(),
  isPreferred: z.boolean().optional(),
});
export const UpdateSupplierItemSchema = z.object({
  id: z.string().uuid(),
  supplierSku: z.string().nullable().optional(),
  unitPrice: DecimalLike.optional(),
  minOrderQty: DecimalLike.nullable().optional(),
  leadTimeDays: z.number().int().min(0).nullable().optional(),
  isPreferred: z.boolean().optional(),
});

/** ===== PurchaseOrder / PurchaseOrderItem ===== */
const PurchaseOrderStatusEnum = PurchaseOrderStatus;

export const PurchaseOrderItemSchema = z.object({
  id: z.string().uuid(),
  purchaseOrderId: z.string().uuid(),
  inventoryItemId: z.string().uuid(),
  quantity: DecimalLike,
  unitPrice: DecimalLike,
  totalPrice: DecimalLike,
  receivedQty: DecimalLike.default(0),
  notes: z.string().nullable().optional(),
});
export const CreatePurchaseOrderItemSchema = z.object({
  inventoryItemId: z.string().uuid(),
  quantity: DecimalLike,
  unitPrice: DecimalLike,
  notes: z.string().optional(),
});

export const PurchaseOrderSchema = z.object({
  id: z.string().uuid(),
  supplierId: z.string().uuid(),
  restaurantId: z.string().uuid(),
  orderNumber: z.string(),
  status: PurchaseOrderStatusEnum.default("draft"),
  orderDate: z.date(),
  expectedDate: z.date().nullable().optional(),
  receivedDate: z.date().nullable().optional(),
  totalAmount: DecimalLike,
  notes: z.string().nullable().optional(),
  createdById: z.string().uuid(),
  createdAt: z.date(),
  updatedAt: z.date(),
});
export const CreatePurchaseOrderSchema = z.object({
  supplierId: z.string().uuid(),
  restaurantId: z.string().uuid(),
  status: PurchaseOrderStatusEnum.optional(),
  orderDate: z.date(),
  expectedDate: z.date().optional(),
  notes: z.string().optional(),
  createdById: z.string().uuid(),
  items: z.array(CreatePurchaseOrderItemSchema).min(1),
});
export const UpdatePurchaseOrderSchema = z.object({
  id: z.string().uuid(),
  status: PurchaseOrderStatusEnum.optional(),
  expectedDate: z.date().nullable().optional(),
  receivedDate: z.date().nullable().optional(),
  notes: z.string().nullable().optional(),
});

/** ===== WarehouseReceipt / Item ===== */
const WarehouseReceiptStatus = z.enum(["draft","pending","approved","received","cancelled"]);

export const WarehouseReceiptItemSchema = z.object({
  id: z.string().uuid(),
  receiptId: z.string().uuid(),
  inventoryItemId: z.string().uuid(),
  quantity: DecimalLike,
  unitPrice: DecimalLike,
  totalPrice: DecimalLike,
  expiryDate: z.date().nullable().optional(),
  batchNumber: z.string().nullable().optional(),
  notes: z.string().nullable().optional(),
});
export const CreateWarehouseReceiptItemSchema = z.object({
  inventoryItemId: z.string().uuid(),
  quantity: DecimalLike,
  unitPrice: DecimalLike,
  expiryDate: z.date().optional(),
  batchNumber: z.string().optional(),
  notes: z.string().optional(),
});

export const WarehouseReceiptSchema = z.object({
  id: z.string().uuid(),
  restaurantId: z.string().uuid(),
  warehouseId: z.string().uuid(),
  receiptNumber: z.string(),
  supplierId: z.string().uuid().nullable().optional(),
  receiptDate: z.date(),
  status: WarehouseReceiptStatus.default("draft"),
  totalAmount: DecimalLike,
  notes: z.string().nullable().optional(),
  createdById: z.string().uuid(),
  approvedById: z.string().uuid().nullable().optional(),
  approvedAt: z.date().nullable().optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
});
export const CreateWarehouseReceiptSchema = z.object({
  restaurantId: z.string().uuid(),
  warehouseId: z.string().uuid(),
  supplierId: z.string().uuid().optional(),
  receiptDate: z.date(),
  status: WarehouseReceiptStatus.optional(),
  notes: z.string().optional(),
  createdById: z.string().uuid(),
  items: z.array(CreateWarehouseReceiptItemSchema).min(1),
});

/** ===== WarehouseIssue / Item ===== */
const WarehouseIssueStatus = z.enum(["draft","pending","approved","issued","cancelled"]);
const WarehouseIssuePurpose = z.enum(["cooking","waste","transfer","adjustment","sample","maintenance","other"]);

export const WarehouseIssueItemSchema = z.object({
  id: z.string().uuid(),
  issueId: z.string().uuid(),
  inventoryItemId: z.string().uuid(),
  quantity: DecimalLike,
  unitPrice: DecimalLike,
  totalPrice: DecimalLike,
  batchNumber: z.string().nullable().optional(),
  notes: z.string().nullable().optional(),
});
export const CreateWarehouseIssueItemSchema = z.object({
  inventoryItemId: z.string().uuid(),
  quantity: DecimalLike,
  unitPrice: DecimalLike,
  batchNumber: z.string().optional(),
  notes: z.string().optional(),
});

export const WarehouseIssueSchema = z.object({
  id: z.string().uuid(),
  restaurantId: z.string().uuid(),
  warehouseId: z.string().uuid(),
  issueNumber: z.string(),
  issueDate: z.date(),
  status: WarehouseIssueStatus.default("draft"),
  purpose: WarehouseIssuePurpose,
  totalAmount: DecimalLike,
  notes: z.string().nullable().optional(),
  createdById: z.string().uuid(),
  approvedById: z.string().uuid().nullable().optional(),
  approvedAt: z.date().nullable().optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
});
export const CreateWarehouseIssueSchema = z.object({
  restaurantId: z.string().uuid(),
  warehouseId: z.string().uuid(),
  issueDate: z.date(),
  status: WarehouseIssueStatus.optional(),
  purpose: WarehouseIssuePurpose,
  notes: z.string().optional(),
  createdById: z.string().uuid(),
  items: z.array(CreateWarehouseIssueItemSchema).min(1),
});

/** ===== WarehouseTransfer / Item ===== */
export const WarehouseTransferItemSchema = z.object({
  id: z.string().uuid(),
  transferId: z.string().uuid(),
  inventoryItemId: z.string().uuid(),
  quantity: DecimalLike,
  notes: z.string().nullable().optional(),
});
export const CreateWarehouseTransferItemSchema = z.object({
  inventoryItemId: z.string().uuid(),
  quantity: DecimalLike,
  notes: z.string().optional(),
});

export const WarehouseTransferSchema = z.object({
  id: z.string().uuid(),
  restaurantId: z.string().uuid(),
  fromWarehouseId: z.string().uuid(),
  toWarehouseId: z.string().uuid(),
  transferNumber: z.string(),
  status: z.string().default("draft"),
  transferDate: z.date(),
  notes: z.string().nullable().optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
});
export const CreateWarehouseTransferSchema = z.object({
  restaurantId: z.string().uuid(),
  fromWarehouseId: z.string().uuid(),
  toWarehouseId: z.string().uuid(),
  transferDate: z.date(),
  status: z.string().optional(),
  notes: z.string().optional(),
  items: z.array(CreateWarehouseTransferItemSchema).min(1),
});
