import { z } from "zod";

const DeliveryVehicle = z.enum(["motorcycle","bicycle","car","scooter","walking"]);
const DeliveryStaffStatus = z.enum(["available","busy","offline","onBreak","maintenance"]);
const DeliveryStatus = z.enum(["assigned","accepted","pickedUp","inTransit","delivered","failed","cancelled"]);

const DecimalLike = z.union([z.number(), z.string()]).refine((v) => {
  const n = typeof v === "string" ? Number(v) : v;
  return Number.isFinite(n);
}, { message: "Expected a finite number or numeric string" });

/** ===== DeliveryStaff ===== */
export const DeliveryStaffSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  vehicleType: DeliveryVehicle,
  licensePlate: z.string().nullable().optional(),
  status: DeliveryStaffStatus.default("available"),
  currentZone: z.string().nullable().optional(),
  maxCapacity: z.number().int().min(1).default(5),
  rating: DecimalLike.nullable().optional(),
  totalDeliveries: z.number().int().default(0),
  totalDistanceKm: DecimalLike.default(0),
  totalEarnings: DecimalLike.default(0),
  createdAt: z.date(),
  updatedAt: z.date(),
});
export const CreateDeliveryStaffSchema = z.object({
  userId: z.string().uuid(),
  vehicleType: DeliveryVehicle,
  licensePlate: z.string().optional(),
  status: DeliveryStaffStatus.optional(),
  currentZone: z.string().optional(),
  maxCapacity: z.number().int().min(1).optional(),
});
export const UpdateDeliveryStaffSchema = z.object({
  id: z.string().uuid(),
  vehicleType: DeliveryVehicle.optional(),
  licensePlate: z.string().nullable().optional(),
  status: DeliveryStaffStatus.optional(),
  currentZone: z.string().nullable().optional(),
  maxCapacity: z.number().int().min(1).optional(),
});

/** ===== Delivery ===== */
export const DeliverySchema = z.object({
  id: z.string().uuid(),
  orderId: z.string().uuid(),
  restaurantId: z.string().uuid(),
  deliveryStaffId: z.string().uuid().nullable().optional(),
  status: DeliveryStatus.default("assigned"),
  assignedAt: z.date().nullable().optional(),
  pickedUpAt: z.date().nullable().optional(),
  deliveredAt: z.date().nullable().optional(),
  estimatedTimeMin: z.number().int().nullable().optional(),
  actualTimeMin: z.number().int().nullable().optional(),
  deliveryFee: DecimalLike,
  distanceKm: DecimalLike.nullable().optional(),
  destLat: DecimalLike.nullable().optional(),
  destLng: DecimalLike.nullable().optional(),
  notes: z.string().optional(),
  customerRating: z.number().int().min(1).max(5).nullable().optional(),
  customerFeedback: z.string().nullable().optional(),
  deliveryPhoto: z.string().nullable().optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
});
export const CreateDeliverySchema = z.object({
  orderId: z.string().uuid(),
  restaurantId: z.string().uuid(),
  deliveryStaffId: z.string().uuid().optional(),
  status: DeliveryStatus.optional(),
  estimatedTimeMin: z.number().int().min(0).optional(),
  deliveryFee: DecimalLike,
  distanceKm: DecimalLike.optional(),
  destLat: DecimalLike.optional(),
  destLng: DecimalLike.optional(),
  notes: z.string().optional(),
});
export const UpdateDeliverySchema = z.object({
  id: z.string().uuid(),
  deliveryStaffId: z.string().uuid().nullable().optional(),
  status: DeliveryStatus.optional(),
  assignedAt: z.date().nullable().optional(),
  pickedUpAt: z.date().nullable().optional(),
  deliveredAt: z.date().nullable().optional(),
  actualTimeMin: z.number().int().min(0).nullable().optional(),
  customerRating: z.number().int().min(1).max(5).nullable().optional(),
  customerFeedback: z.string().nullable().optional(),
  deliveryPhoto: z.string().nullable().optional(),
});

/** ===== DeliveryLocation ===== */
export const DeliveryLocationSchema = z.object({
  id: z.string().uuid(),
  deliveryId: z.string().uuid(),
  lat: DecimalLike,
  lng: DecimalLike,
  accuracyM: DecimalLike.nullable().optional(),
  headingDeg: DecimalLike.nullable().optional(),
  speedMps: DecimalLike.nullable().optional(),
  capturedAt: z.date(),
});
export const CreateDeliveryLocationSchema = z.object({
  deliveryId: z.string().uuid(),
  lat: DecimalLike,
  lng: DecimalLike,
  accuracyM: DecimalLike.optional(),
  headingDeg: DecimalLike.optional(),
  speedMps: DecimalLike.optional(),
  capturedAt: z.date().optional(),
});

/** ===== DeliveryZone ===== */
export const DeliveryZoneSchema = z.object({
  id: z.string().uuid(),
  restaurantId: z.string().uuid(),
  name: z.string(),
  polygonGeo: z.any(),
  deliveryFee: DecimalLike,
  minOrder: DecimalLike.nullable().optional(),
  maxDistanceKm: DecimalLike.nullable().optional(),
  isActive: z.boolean().default(true),
  createdAt: z.date(),
  updatedAt: z.date(),
});
export const CreateDeliveryZoneSchema = z.object({
  restaurantId: z.string().uuid(),
  name: z.string(),
  polygonGeo: z.any(),
  deliveryFee: DecimalLike,
  minOrder: DecimalLike.optional(),
  maxDistanceKm: DecimalLike.optional(),
  isActive: z.boolean().optional(),
});
export const UpdateDeliveryZoneSchema = z.object({
  id: z.string().uuid(),
  name: z.string().optional(),
  polygonGeo: z.any().optional(),
  deliveryFee: DecimalLike.optional(),
  minOrder: DecimalLike.nullable().optional(),
  maxDistanceKm: DecimalLike.nullable().optional(),
  isActive: z.boolean().optional(),
});
