import { z } from "zod";

/** Enums */
const TableStatus = z.enum(["available","occupied","reserved","maintenance","outOfOrder"]);
const ReservationStatus = z.enum(["pending","confirmed","seated","completed","cancelled","noShow"]);
const TableOrderStatus = z.enum(["active","completed","cancelled"]);

/** Helpers */
const DecimalLike = z.union([z.number(), z.string()]).refine((v) => {
  const n = typeof v === "string" ? Number(v) : v;
  return Number.isFinite(n);
}, { message: "Expected a finite number or numeric string" });

/** ===== Table ===== */
export const TableSchema = z.object({
  id: z.string().uuid(),
  restaurantId: z.string().uuid(),
  tableNumber: z.string(),
  capacity: z.number().int().min(1).default(4),
  location: z.string().optional(),
  status: TableStatus.default("available"),
  qrCode: z.string().nullable().optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
});
export const CreateTableSchema = z.object({
  restaurantId: z.string().uuid(),
  tableNumber: z.string(),
  capacity: z.number().int().min(1).optional(),
  location: z.string().optional(),
  status: TableStatus.optional(),
  qrCode: z.string().optional(),
});
export const UpdateTableSchema = z.object({
  id: z.string().uuid(),
  tableNumber: z.string().optional(),
  capacity: z.number().int().min(1).optional(),
  location: z.string().optional(),
  status: TableStatus.optional(),
  qrCode: z.string().nullable().optional(),
});

/** ===== Reservation ===== */
export const ReservationSchema = z.object({
  id: z.string().uuid(),
  tableId: z.string().uuid(),
  customerId: z.string().uuid().nullable().optional(),
  customerName: z.string(),
  customerPhone: z.string(),
  customerEmail: z.string().email().nullable().optional(),
  partySize: z.number().int().min(1),
  reservationDate: z.date(),
  durationHours: DecimalLike.default(2),
  status: ReservationStatus.default("pending"),
  specialRequests: z.string().optional(),
  notes: z.string().optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
});
export const CreateReservationSchema = z.object({
  tableId: z.string().uuid(),
  customerId: z.string().uuid().optional(),
  customerName: z.string(),
  customerPhone: z.string(),
  customerEmail: z.string().email().optional(),
  partySize: z.number().int().min(1),
  reservationDate: z.date(),
  durationHours: DecimalLike.optional(),
  status: ReservationStatus.optional(),
  specialRequests: z.string().optional(),
  notes: z.string().optional(),
});
export const UpdateReservationSchema = z.object({
  id: z.string().uuid(),
  customerId: z.string().uuid().nullable().optional(),
  customerName: z.string().optional(),
  customerPhone: z.string().optional(),
  customerEmail: z.string().email().nullable().optional(),
  partySize: z.number().int().min(1).optional(),
  reservationDate: z.date().optional(),
  durationHours: DecimalLike.optional(),
  status: ReservationStatus.optional(),
  specialRequests: z.string().optional(),
  notes: z.string().optional(),
});

/** ===== TableOrder ===== */
export const TableOrderSchema = z.object({
  id: z.string().uuid(),
  tableId: z.string().uuid(),
  orderId: z.string().uuid().nullable().optional(),
  sessionCode: z.string(),
  status: TableOrderStatus.default("active"),
  openedAt: z.date(),
  closedAt: z.date().nullable().optional(),
  totalAmount: DecimalLike.nullable().optional(),
  staffId: z.string().uuid().nullable().optional(),
});
export const CreateTableOrderSchema = z.object({
  tableId: z.string().uuid(),
  orderId: z.string().uuid().optional(),
  sessionCode: z.string().min(3),
  status: TableOrderStatus.optional(),
  openedAt: z.date().optional(),
  closedAt: z.date().optional(),
  totalAmount: DecimalLike.optional(),
  staffId: z.string().uuid().optional(),
});
export const UpdateTableOrderSchema = z.object({
  id: z.string().uuid(),
  orderId: z.string().uuid().nullable().optional(),
  status: TableOrderStatus.optional(),
  closedAt: z.date().nullable().optional(),
  totalAmount: DecimalLike.nullable().optional(),
  staffId: z.string().uuid().nullable().optional(),
});
