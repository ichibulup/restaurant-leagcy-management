import { z } from "zod";

const StaffShiftType = z.enum(["morning","afternoon","evening","night","fullDay","splitShift"]);
const StaffScheduleStatus = z.enum(["scheduled","confirmed","inProgress","completed","absent","late","cancelled"]);

/** Helpers */
const DecimalLike = z.union([z.number(), z.string()]).refine((v) => {
  const n = typeof v === "string" ? Number(v) : v;
  return Number.isFinite(n);
}, { message: "Expected a finite number or numeric string" });

/** Enums (local) */
const OrganizationRole = z.enum(["admin","member","guest"]);
const RestaurantStatus = z.enum(["active","inactive","maintenance","closed"]);
const RestaurantStaffRole = z.enum(["staff","manager","chef","cashier","security","cleaner","supervisor","sousChef","waiter","host"]);
const StaffStatus = z.enum(["active","inactive","onLeave","suspended","terminated"]);

/** ===== Organization / Membership / Chain ===== */
export const OrganizationSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  code: z.string(),
  description: z.string().optional(),
  ownerId: z.string().uuid(),
  createdAt: z.date(),
  updatedAt: z.date(),
  logoUrl: z.string().url().optional(),
});
export const CreateOrganizationSchema = z.object({
  name: z.string(),
  code: z.string(),
  description: z.string().optional(),
  ownerId: z.string().uuid(),
  logoUrl: z.string().url().optional(),
});
export const UpdateOrganizationSchema = z.object({
  id: z.string().uuid(),
  name: z.string().optional(),
  code: z.string().optional(),
  description: z.string().optional(),
  ownerId: z.string().uuid().optional(),
  logoUrl: z.string().url().optional(),
});

export const OrganizationMembershipSchema = z.object({
  id: z.string().uuid(),
  organizationId: z.string().uuid(),
  userId: z.string().uuid(),
  role: OrganizationRole.default("member"),
  createdAt: z.date(),
  updatedAt: z.date(),
  joinedAt: z.date().nullable().optional(),
  invitedAt: z.date().nullable().optional(),
});
export const CreateOrganizationMembershipSchema = z.object({
  organizationId: z.string().uuid(),
  userId: z.string().uuid(),
  role: OrganizationRole.optional(),
  joinedAt: z.date().optional(),
  invitedAt: z.date().optional(),
});
export const UpdateOrganizationMembershipSchema = z.object({
  id: z.string().uuid(),
  role: OrganizationRole.optional(),
  joinedAt: z.date().nullable().optional(),
  invitedAt: z.date().nullable().optional(),
});

export const RestaurantChainSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  description: z.string().optional(),
  logoUrl: z.string().url().optional(),
  organizationId: z.string().uuid(),
  createdAt: z.date(),
  updatedAt: z.date(),
});
export const CreateRestaurantChainSchema = z.object({
  organizationId: z.string().uuid(),
  name: z.string(),
  description: z.string().optional(),
  logoUrl: z.string().url().optional(),
});
export const UpdateRestaurantChainSchema = z.object({
  id: z.string().uuid(),
  name: z.string().optional(),
  description: z.string().optional(),
  logoUrl: z.string().url().optional(),
});

/** ===== Restaurant ===== */
export const RestaurantSchema = z.object({
  id: z.string().uuid(),
  organizationId: z.string().uuid(),
  chainId: z.string().uuid().nullable().optional(),
  code: z.string(),
  name: z.string(),
  address: z.string(),
  phoneNumber: z.string().optional(),
  email: z.string().email().optional(),
  description: z.string().optional(),
  coverUrl: z.string().url().optional(),
  logoUrl: z.string().url().optional(),
  openingHours: z.any().optional(),
  status: RestaurantStatus.default("active"),
  managerId: z.string().uuid().nullable().optional(),
  timezone: z.string().optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
});
export const CreateRestaurantSchema = z.object({
  organizationId: z.string().uuid(),
  chainId: z.string().uuid().optional(),
  code: z.string(),
  name: z.string(),
  address: z.string(),
  phoneNumber: z.string().optional(),
  email: z.string().email().optional(),
  description: z.string().optional(),
  coverUrl: z.string().url().optional(),
  logoUrl: z.string().url().optional(),
  openingHours: z.any().optional(),
  status: RestaurantStatus.optional(),
  managerId: z.string().uuid().optional(),
  timezone: z.string().optional(),
});
export const UpdateRestaurantSchema = z.object({
  id: z.string().uuid(),
  code: z.string().optional(),
  name: z.string().optional(),
  address: z.string().optional(),
  phoneNumber: z.string().optional(),
  email: z.string().email().optional(),
  description: z.string().optional(),
  coverUrl: z.string().url().optional(),
  logoUrl: z.string().url().optional(),
  openingHours: z.any().optional(),
  status: RestaurantStatus.optional(),
  managerId: z.string().uuid().nullable().optional(),
  timezone: z.string().optional(),
});

/** ===== RestaurantUserRole ===== */
export const RestaurantUserRoleSchema = z.object({
  id: z.string().uuid(),
  restaurantId: z.string().uuid(),
  userId: z.string().uuid(),
  role: RestaurantStaffRole,
  status: StaffStatus.default("active"),
  hourlyRate: DecimalLike.nullable().optional(),
  joinedAt: z.date(),
  leftAt: z.date().nullable().optional(),
});
export const CreateRestaurantUserRoleSchema = z.object({
  restaurantId: z.string().uuid(),
  userId: z.string().uuid(),
  role: RestaurantStaffRole,
  status: StaffStatus.optional(),
  hourlyRate: DecimalLike.optional(),
  joinedAt: z.date().optional(),
  leftAt: z.date().optional(),
});
export const UpdateRestaurantUserRoleSchema = z.object({
  id: z.string().uuid(),
  role: RestaurantStaffRole.optional(),
  status: StaffStatus.optional(),
  hourlyRate: DecimalLike.nullable().optional(),
  leftAt: z.date().nullable().optional(),
});

/* ================================================================================================================== */
/* ================================================================================================================== */
/* ================================================================================================================== */
/* ================================================================================================================== */
/* ================================================================================================================== */
/* ================================================================================================================== */
/* ================================================================================================================== */
/* ================================================================================================================== */
/* ================================================================================================================== */
/* ================================================================================================================== */

/** ===== StaffSchedule ===== */
export const StaffScheduleSchema = z.object({
  id: z.string().uuid(),
  staffId: z.string().uuid(),
  restaurantId: z.string().uuid(),
  shiftDate: z.date(),
  shiftType: StaffShiftType,
  startTime: z.date(),
  endTime: z.date(),
  status: StaffScheduleStatus.default("scheduled"),
  notes: z.string().nullable().optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
});
export const CreateStaffScheduleSchema = z.object({
  staffId: z.string().uuid(),
  restaurantId: z.string().uuid(),
  shiftDate: z.date(),
  shiftType: StaffShiftType,
  startTime: z.date(),
  endTime: z.date(),
  status: StaffScheduleStatus.optional(),
  notes: z.string().optional(),
});
export const UpdateStaffScheduleSchema = z.object({
  id: z.string().uuid(),
  shiftDate: z.date().optional(),
  shiftType: StaffShiftType.optional(),
  startTime: z.date().optional(),
  endTime: z.date().optional(),
  status: StaffScheduleStatus.optional(),
  notes: z.string().nullable().optional(),
});

/** ===== StaffAttendance ===== */
export const StaffAttendanceSchema = z.object({
  id: z.string().uuid(),
  staffId: z.string().uuid(),
  restaurantId: z.string().uuid(),
  scheduleId: z.string().uuid().nullable().optional(),
  workDate: z.date(),
  checkInTime: z.date().nullable().optional(),
  checkOutTime: z.date().nullable().optional(),
  breakMinutes: z.number().int().nullable().optional(),
  overtimeHours: DecimalLike.nullable().optional(),
  totalHours: DecimalLike.nullable().optional(),
  notes: z.string().nullable().optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
});
export const CreateStaffAttendanceSchema = z.object({
  staffId: z.string().uuid(),
  restaurantId: z.string().uuid(),
  scheduleId: z.string().uuid().optional(),
  workDate: z.date(),
  checkInTime: z.date().optional(),
  checkOutTime: z.date().optional(),
  breakMinutes: z.number().int().min(0).optional(),
  overtimeHours: DecimalLike.optional(),
  totalHours: DecimalLike.optional(),
  notes: z.string().optional(),
});
export const UpdateStaffAttendanceSchema = z.object({
  id: z.string().uuid(),
  scheduleId: z.string().uuid().nullable().optional(),
  checkInTime: z.date().nullable().optional(),
  checkOutTime: z.date().nullable().optional(),
  breakMinutes: z.number().int().min(0).nullable().optional(),
  overtimeHours: DecimalLike.nullable().optional(),
  totalHours: DecimalLike.nullable().optional(),
  notes: z.string().nullable().optional(),
});
