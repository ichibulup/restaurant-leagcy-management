import { z } from "zod";

const RevenueReportType = z.enum(["daily","weekly","monthly","yearly"]);
const KpiPeriod = z.enum(["daily","weekly","monthly","quarterly","yearly"]);
const AnalyticsEvent = z.enum([
  "pageView","menuItemView","orderCreated","orderCompleted","userRegistration","reservationCreated","reviewSubmitted",
  "searchPerformed","deliveryAssigned","deliveryCompleted","inventoryLow","supplierOrderCreated","warehouseReceiptCreated",
  "warehouseIssueCreated","staffCheckIn","staffCheckOut","paymentProcessed","voucherUsed","promotionApplied"
]);

const DecimalLike = z.union([z.number(), z.string()]).refine((v) => {
  const n = typeof v === "string" ? Number(v) : v;
  return Number.isFinite(n);
}, { message: "Expected a finite number or numeric string" });

/** ===== RevenueReport ===== */
export const RevenueReportSchema = z.object({
  id: z.string().uuid(),
  restaurantId: z.string().uuid(),
  reportDate: z.date(),
  reportType: RevenueReportType,
  totalRevenue: DecimalLike,
  totalOrders: z.number().int().default(0),
  totalCustomers: z.number().int().default(0),
  avgOrderValue: DecimalLike.nullable().optional(),
  dineInRevenue: DecimalLike.nullable().optional(),
  takeawayRevenue: DecimalLike.nullable().optional(),
  deliveryRevenue: DecimalLike.nullable().optional(),
  popularItems: z.any().nullable().optional(),
  paymentBreakdown: z.any().nullable().optional(),
  hourlyBreakdown: z.any().nullable().optional(),
  createdAt: z.date(),
});
export const CreateRevenueReportSchema = z.object({
  restaurantId: z.string().uuid(),
  reportDate: z.date(),
  reportType: RevenueReportType,
  totalRevenue: DecimalLike,
  totalOrders: z.number().int().min(0).optional(),
  totalCustomers: z.number().int().min(0).optional(),
  avgOrderValue: DecimalLike.optional(),
  dineInRevenue: DecimalLike.optional(),
  takeawayRevenue: DecimalLike.optional(),
  deliveryRevenue: DecimalLike.optional(),
  popularItems: z.any().optional(),
  paymentBreakdown: z.any().optional(),
  hourlyBreakdown: z.any().optional(),
});

/** ===== KpiMetric ===== */
export const KpiMetricSchema = z.object({
  id: z.string().uuid(),
  restaurantId: z.string().uuid(),
  metricName: z.string(),
  metricValue: DecimalLike,
  metricDate: z.date(),
  periodType: KpiPeriod,
  createdAt: z.date(),
});
export const CreateKpiMetricSchema = z.object({
  restaurantId: z.string().uuid(),
  metricName: z.string(),
  metricValue: DecimalLike,
  metricDate: z.date(),
  periodType: KpiPeriod,
});

/** ===== AnalyticsEventLog ===== */
export const AnalyticsEventLogSchema = z.object({
  id: z.string().uuid(),
  eventType: AnalyticsEvent,
  entityType: z.string(),
  entityId: z.string(),
  restaurantId: z.string().uuid().nullable().optional(),
  userId: z.string().uuid().nullable().optional(),
  metadata: z.any().nullable().optional(),
  createdAt: z.date(),
});
export const CreateAnalyticsEventLogSchema = z.object({
  eventType: AnalyticsEvent,
  entityType: z.string(),
  entityId: z.string(),
  restaurantId: z.string().uuid().optional(),
  userId: z.string().uuid().optional(),
  metadata: z.any().optional(),
  createdAt: z.date().optional(),
});
