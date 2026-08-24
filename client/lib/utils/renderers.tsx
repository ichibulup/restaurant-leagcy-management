import React from "react";
import { Badge } from "@/components/element/badge";
import {
  AlertCircle,
  AlertTriangle,
  Ban,
  Calendar,
  CheckCircle,
  Clock,
  CreditCard,
  DollarSign,
  RefreshCw,
  Star,
  Users,
  XCircle,
} from "lucide-react";
import {
  AuthProvider,
  DeliveryStatus,
  OrderStatus,
  OrderType,
  PaymentMethod,
  PaymentStatus,
  PurchaseOrderStatus,
  ReservationStatus,
  RestaurantStaffRole,
  RestaurantStatus,
  TableStatus,
  StaffStatus,
  SupplierStatus,
  UserActivityStatus,
  UserRole,
  UserStatus,
  WarehouseIssuePurpose,
  WarehouseIssueStatus,
  WarehouseReceiptStatus,
  WarehouseTransferStatus,
  InventoryUnit,
} from "@/lib/interfaces";

export type BadgeVariant = React.ComponentProps<typeof Badge>["variant"];
export type LabelColorConfig = { label: string; color: string };
export type BadgeDisplayConfig = { label: string; className: string };

export const normalizeKey = (value: unknown) =>
  String(value ?? "")
    .trim()
    .replace(/[_\s-]/g, "")
    .toLowerCase();

export const getReservationStatusLabel = (
  status?: ReservationStatus | null,
  fallback = "Đang xử lý"
) => {
  switch (status) {
    case ReservationStatus.pending:
      return "Chờ xác nhận";
    case ReservationStatus.confirmed:
      return "Đã xác nhận";
    case ReservationStatus.seated:
      return "Đang ngồi";
    case ReservationStatus.completed:
      return "Hoàn thành";
    case ReservationStatus.cancelled:
      return "Đã hủy";
    case ReservationStatus.noShow:
      return "Không đến";
    default:
      return fallback;
  }
};

export const getOrderTypeLabel = (
  type?: OrderType | null,
  fallback = "Không xác định"
) => {
  switch (type) {
    case OrderType.dineIn:
      return "Tại chỗ";
    case OrderType.takeaway:
      return "Mang về";
    case OrderType.delivery:
      return "Giao hàng";
    default:
      return fallback;
  }
};

export const getPaymentMethodLabel = (
  method?: PaymentMethod | null,
  fallback = "Không xác định"
) => {
  switch (method) {
    case PaymentMethod.cash:
      return "Tiền mặt";
    case PaymentMethod.card:
      return "Thẻ tín dụng";
    case PaymentMethod.bankTransfer:
      return "Chuyển khoản";
    case PaymentMethod.momo:
      return "MoMo";
    case PaymentMethod.zalopay:
      return "ZaloPay";
    case PaymentMethod.viettelpay:
      return "ViettelPay";
    case PaymentMethod.vnpay:
      return "VNPay";
    case PaymentMethod.shopeepay:
      return "ShopeePay";
    case PaymentMethod.paypal:
      return "PayPal";
    default:
      return fallback;
  }
};

export const getUserRoleLabel = (
  role?: UserRole | null,
  fallback = "Không xác định"
) => {
  switch (role) {
    case UserRole.customer:
      return "Khách hàng";
    case UserRole.staff:
      return "Nhân viên";
    case UserRole.manager:
      return "Quản lý";
    case UserRole.admin:
      return "Quản trị";
    case UserRole.master:
      return "Tổng quản";
    case UserRole.delivery:
      return "Giao hàng";
    case UserRole.supplier:
      return "Nhà cung cấp";
    case UserRole.warehouse:
      return "Kho";
    default:
      return fallback;
  }
};

export const getUserActivityStatusLabel = (
  status?: UserActivityStatus | null,
  fallback = "Không xác định"
) => {
  switch (status) {
    case UserActivityStatus.available:
      return "Sẵn sàng";
    case UserActivityStatus.busy:
      return "Bận";
    case UserActivityStatus.doNotDisturb:
      return "Không làm phiền";
    case UserActivityStatus.away:
      return "Vắng mặt";
    case UserActivityStatus.offline:
      return "Ngoại tuyến";
    case UserActivityStatus.invisible:
      return "Ẩn";
    default:
      return fallback;
  }
};

export const getRestaurantStatusLabel = (
  status?: RestaurantStatus | null,
  fallback = "Không xác định"
) => {
  switch (status) {
    case RestaurantStatus.active:
      return "Đang hoạt động";
    case RestaurantStatus.inactive:
      return "Tạm ngưng";
    case RestaurantStatus.maintenance:
      return "Bảo trì";
    case RestaurantStatus.closed:
      return "Đã đóng cửa";
    default:
      return fallback;
  }
};

export const getRestaurantStatusVariant = (
  status?: string
): "default" | "secondary" | "destructive" | "outline" => {
  if (!status) return "secondary"
  const normalized = status.toLowerCase()
  if (normalized === "active") return "default"
  if (normalized === "inactive") return "secondary"
  return "outline"
}

export const getRestaurantStaffRoleLabel = (
  role?: RestaurantStaffRole | null,
  fallback = "Không xác định"
) => {
  switch (role) {
    case RestaurantStaffRole.staff:
      return "Nhân viên";
    case RestaurantStaffRole.manager:
      return "Quản lý";
    case RestaurantStaffRole.chef:
      return "Bếp trưởng";
    case RestaurantStaffRole.cashier:
      return "Thu ngân";
    case RestaurantStaffRole.security:
      return "Bảo vệ";
    case RestaurantStaffRole.cleaner:
      return "Tạp vụ";
    case RestaurantStaffRole.supervisor:
      return "Giám sát";
    case RestaurantStaffRole.sousChef:
      return "Bếp phó";
    case RestaurantStaffRole.waiter:
      return "Phục vụ";
    case RestaurantStaffRole.host:
      return "Lễ tân";
    default:
      return fallback;
  }
};

export const getSupplierStatusLabel = (
  status?: SupplierStatus | null,
  fallback = "Không xác định"
) => {
  switch (status) {
    case SupplierStatus.active:
      return "Hoạt động";
    case SupplierStatus.inactive:
      return "Ngưng hoạt động";
    case SupplierStatus.suspended:
      return "Tạm dừng";
    case SupplierStatus.blacklisted:
      return "Cấm";
    default:
      return fallback;
  }
};

export const getAuthProviderLabel = (
  provider?: AuthProvider | null,
  fallback = "Không xác định"
) => {
  switch (provider) {
    case AuthProvider.google:
      return "Google";
    case AuthProvider.facebook:
      return "Facebook";
    case AuthProvider.apple:
      return "Apple";
    case AuthProvider.microsoft:
      return "Microsoft";
    case AuthProvider.github:
      return "GitHub";
    case AuthProvider.discord:
      return "Discord";
    case AuthProvider.email:
      return "Email";
    case AuthProvider.phone:
      return "Số điện thoại";
    case AuthProvider.magicLink:
      return "Magic Link";
    default:
      return fallback;
  }
};

export const getInventoryUnitLabel = (
  unit: InventoryUnit | null | undefined,
  fallback = "Đơn vị"
) => {
  switch (unit) {
    case InventoryUnit.kg:
      return "Kilôgam";
    case InventoryUnit.gram:
      return "Gam";
    case InventoryUnit.liter:
      return "Lít";
    case InventoryUnit.ml:
      return "Mili lít";
    case InventoryUnit.piece:
      return "Cái/Chiếc";
    case InventoryUnit.box:
      return "Hộp";
    case InventoryUnit.bag:
      return "Túi";
    case InventoryUnit.bottle:
      return "Chai";
    case InventoryUnit.can:
      return "Lon";
    case InventoryUnit.pack:
      return "Gói";
    case InventoryUnit.dozen:
      return "Tá (12 cái)";
    case InventoryUnit.case:
      return "Kiện"; 
    case InventoryUnit.carton:
      return "Thùng giấy";
    case InventoryUnit.pallet:
      return "Pallet (Kệ kê hàng)";
    case InventoryUnit.meter:
      return "Mét";
    case InventoryUnit.cm:
      return "Xentimét";
    case InventoryUnit.inch:
      return "Inch (Phân)";
    case InventoryUnit.foot:
      return "Foot (Bộ)";
    case InventoryUnit.yard:
      return "Thước Anh (Yard)";
    case InventoryUnit.gallon:
      return "Gallon (3.78 lít)";
    case InventoryUnit.quart:
      return "Lít Anh (Quart)";
    case InventoryUnit.pint:
      return "Chén rưỡi (Pint)";
    case InventoryUnit.cup:
      return "Cúp/Tách";
    case InventoryUnit.tablespoon:
      return "Muỗng canh (Thìa to)";
    case InventoryUnit.teaspoon:
      return "Muỗng cà phê (Thìa nhỏ)";
    case InventoryUnit.ounce:
      return "Ounce (Lạng Anh)";
    case InventoryUnit.pound:
      return "Pound (Cân Anh)";
    case InventoryUnit.ton:
      return "Tấn";
    case InventoryUnit.other:
      return "Khác";
    default:
      return fallback;
  }
}

export const getWarehouseIssuePurposeLabel = (
  purpose?: WarehouseIssuePurpose | null,
  fallback = "Không xác định"
) => {
  switch (purpose) {
    case WarehouseIssuePurpose.cooking:
      return "Nấu ăn";
    case WarehouseIssuePurpose.waste:
      return "Hủy hàng";
    case WarehouseIssuePurpose.transfer:
      return "Chuyển kho";
    case WarehouseIssuePurpose.adjustment:
      return "Điều chỉnh";
    case WarehouseIssuePurpose.sample:
      return "Hàng mẫu";
    case WarehouseIssuePurpose.maintenance:
      return "Bảo trì";
    case WarehouseIssuePurpose.other:
      return "Khác";
    default:
      return fallback;
  }
};

export const getWarehouseIssueStatusLabel = (
  status?: WarehouseIssueStatus | null,
  fallback = "Không xác định"
) => {
  switch (status) {
    case WarehouseIssueStatus.draft:
      return "Nháp";
    case WarehouseIssueStatus.pending:
      return "Chờ duyệt";
    case WarehouseIssueStatus.approved:
      return "Đã duyệt";
    case WarehouseIssueStatus.issued:
      return "Đã xuất kho";
    case WarehouseIssueStatus.cancelled:
      return "Đã hủy";
    default:
      return fallback;
  }
}

export const getWarehouseReceiptStatusLabel = (
  status?: WarehouseReceiptStatus | null,
  fallback = "Không xác định"
) => {
  switch (status) {
    case WarehouseReceiptStatus.draft:
      return "Nháp";
    case WarehouseReceiptStatus.pending:
      return "Chờ duyệt";
    case WarehouseReceiptStatus.approved:
      return "Đã duyệt";
    case WarehouseReceiptStatus.received:
      return "Đã nhập kho";
    case WarehouseReceiptStatus.cancelled:
      return "Đã hủy";
    default:
      return fallback;
  }
}

export const getWarehouseTransferStatusLabel = (
  status?: WarehouseTransferStatus | null,
  fallback = "Không xác định"
) => {
  switch (status) {
    case WarehouseTransferStatus.draft:
      return "Nháp";
    case WarehouseTransferStatus.pending:
      return "Chờ duyệt";
    case WarehouseTransferStatus.approved:
      return "Đã duyệt";
    case WarehouseTransferStatus.completed:
      return "Đã hoàn thành";
    case WarehouseTransferStatus.cancelled:
      return "Đã hủy";
    default:
      return fallback;
  }
}

export const getReservationStatusColor = (
  status?: ReservationStatus | null,
  tone: "soft" | "solid" = "soft",
  fallback?: string
) => {
  const defaultFallback = tone === "solid" ? "bg-gray-500 text-white" : "bg-gray-100 text-gray-800";
  const finalFallback = fallback ?? defaultFallback;
  switch (status) {
    case ReservationStatus.pending:
      return tone === "solid" ? "bg-yellow-500 text-white" : "bg-yellow-100 text-yellow-800";
    case ReservationStatus.confirmed:
      return tone === "solid" ? "bg-blue-500 text-white" : "bg-blue-100 text-blue-800";
    case ReservationStatus.seated:
      return tone === "solid" ? "bg-green-500 text-white" : "bg-green-100 text-green-800";
    case ReservationStatus.completed:
      return tone === "solid" ? "bg-gray-500 text-white" : "bg-gray-100 text-gray-800";
    case ReservationStatus.cancelled:
      return tone === "solid" ? "bg-red-500 text-white" : "bg-red-100 text-red-800";
    case ReservationStatus.noShow:
      return tone === "solid" ? "bg-orange-500 text-white" : "bg-orange-100 text-orange-800";
    default:
      return finalFallback;
  }
};

export const getOrderStatusColor = (
  status?: OrderStatus | null,
  tone: "soft" | "solid" = "soft",
  fallback?: string
) => {
  const defaultFallback = tone === "solid" ? "bg-gray-500 text-white" : "bg-gray-100 text-gray-800";
  const finalFallback = fallback ?? defaultFallback;
  switch (status) {
    case OrderStatus.pending:
      return tone === "solid" ? "bg-yellow-500 text-white" : "bg-yellow-100 text-yellow-800";
    case OrderStatus.confirmed:
      return tone === "solid" ? "bg-blue-500 text-white" : "bg-blue-100 text-blue-800";
    case OrderStatus.preparing:
      return tone === "solid" ? "bg-purple-500 text-white" : "bg-purple-100 text-purple-800";
    case OrderStatus.ready:
      return tone === "solid" ? "bg-indigo-500 text-white" : "bg-indigo-100 text-indigo-800";
    case OrderStatus.served:
      return tone === "solid" ? "bg-teal-500 text-white" : "bg-teal-100 text-teal-800";
    case OrderStatus.completed:
      return tone === "solid" ? "bg-green-500 text-white" : "bg-green-100 text-green-800";
    case OrderStatus.cancelled:
      return tone === "solid" ? "bg-red-500 text-white" : "bg-red-100 text-red-800";
    default:
      return finalFallback;
  }
};

export const getOrderTypeColor = (
  type?: OrderType | null,
  tone: "soft" | "solid" = "soft",
  fallback?: string
) => {
  const defaultFallback = tone === "solid" ? "bg-gray-500 text-white" : "bg-gray-100 text-gray-800";
  const finalFallback = fallback ?? defaultFallback;
  switch (type) {
    case OrderType.dineIn:
      return tone === "solid" ? "bg-blue-500 text-white" : "bg-blue-100 text-blue-800";
    case OrderType.takeaway:
      return tone === "solid" ? "bg-green-500 text-white" : "bg-green-100 text-green-800";
    case OrderType.delivery:
      return tone === "solid" ? "bg-purple-500 text-white" : "bg-purple-100 text-purple-800";
    default:
      return finalFallback;
  }
};

export const getPaymentStatusColor = (
  status?: PaymentStatus | null,
  tone: "soft" | "solid" = "soft",
  fallback?: string
) => {
  const defaultFallback = tone === "solid" ? "bg-gray-500 text-white" : "bg-gray-100 text-gray-800";
  const finalFallback = fallback ?? defaultFallback;
  switch (status) {
    case PaymentStatus.pending:
      return tone === "solid" ? "bg-yellow-500 text-white" : "bg-yellow-100 text-yellow-800";
    case PaymentStatus.processing:
      return tone === "solid" ? "bg-orange-500 text-white" : "bg-orange-100 text-orange-800";
    case PaymentStatus.completed:
      return tone === "solid" ? "bg-green-500 text-white" : "bg-green-100 text-green-800";
    case PaymentStatus.refunded:
      return tone === "solid" ? "bg-red-500 text-white" : "bg-red-100 text-red-800";
    case PaymentStatus.failed:
      return tone === "solid" ? "bg-gray-500 text-white" : "bg-gray-100 text-gray-800";
    case PaymentStatus.cancelled:
      return tone === "solid" ? "bg-gray-400 text-white" : "bg-gray-100 text-gray-700";
    default:
      return finalFallback;
  }
};

export const getSupplierStatusColor = (
  status?: SupplierStatus | null,
  fallback = "bg-gray-100 text-gray-800"
) => {
  switch (status) {
    case SupplierStatus.active:
      return "bg-green-100 text-green-800";
    case SupplierStatus.inactive:
      return "bg-gray-100 text-gray-800";
    case SupplierStatus.suspended:
      return "bg-yellow-100 text-yellow-800";
    case SupplierStatus.blacklisted:
      return "bg-red-100 text-red-800";
    default:
      return fallback;
  }
};

export const getOrderTypeDisplayConfig = (options: {
  orderType?: OrderType | null;
  orderChannel?: "online" | null;
  fallbackLabel?: string;
  fallbackColor?: string;
}): LabelColorConfig => {
  if (options.orderChannel === "online") {
    return { label: "Online", color: "bg-orange-500" };
  }

  return {
    label: getOrderTypeLabel(options.orderType, options.fallbackLabel ?? "Không xác định"),
    color: getOrderTypeColor(options.orderType, "solid", options.fallbackColor ?? "bg-gray-500 text-white"),
  };
};

export const getOrderStatusDisplayConfig = (options: {
  status?: OrderStatus | null;
  paymentStatus?: PaymentStatus | null;
  fallbackLabel?: string;
  fallbackColor?: string;
}): LabelColorConfig => {
  if (options.paymentStatus === PaymentStatus.refunded) {
    return { label: "Đã hoàn tiền", color: "bg-orange-500 text-white" };
  }

  return {
    label: getOrderStatusLabel(options.status, options.fallbackLabel ?? "Không xác định"),
    color: getOrderStatusColor(options.status, "solid", options.fallbackColor ?? "bg-gray-500 text-white"),
  };
};

export const getPaymentStatusDisplayConfig = (
  status?: PaymentStatus | null,
  options?: { fallbackLabel?: string; fallbackColor?: string }
): LabelColorConfig => ({
  label: getPaymentStatusLabel(status, options?.fallbackLabel ?? "Không xác định"),
  color: getPaymentStatusColor(status, "solid", options?.fallbackColor ?? "bg-gray-500 text-white"),
});

export const getOrderHistoryPaymentStatusDisplayConfig = (
  status?: PaymentStatus | null,
  options?: { fallbackLabel?: string; fallbackColor?: string }
): LabelColorConfig => {
  switch (status) {
    case PaymentStatus.pending:
      return { label: "Chờ thanh toán", color: "bg-yellow-500 text-white" };
    case PaymentStatus.processing:
      return { label: "Hoàn tiền một phần", color: "bg-yellow-500 text-white" };
    case PaymentStatus.completed:
      return { label: "Đã thanh toán", color: "bg-green-500 text-white" };
    case PaymentStatus.failed:
      return { label: "Thanh toán thất bại", color: "bg-red-600 text-white" };
    case PaymentStatus.cancelled:
      return { label: "Chưa thanh toán", color: "bg-gray-500 text-white" };
    case PaymentStatus.refunded:
      return { label: "Đã hoàn tiền", color: "bg-red-500 text-white" };
    default:
      return {
        label: options?.fallbackLabel ?? "Không xác định",
        color: options?.fallbackColor ?? "bg-gray-500 text-white",
      };
  }
};

export const getPaymentMethodDisplayLabel = (options: {
  paymentMethod?: PaymentMethod | null;
  paymentMethodLabel?: string | null;
  fallback?: string;
}) => {
  if (options.paymentMethodLabel) return options.paymentMethodLabel;
  return getPaymentMethodLabel(options.paymentMethod, options.fallback ?? "Không xác định");
};

export const getPaymentMethodIcon = (options: {
  paymentMethod?: PaymentMethod | null;
  isSplit?: boolean;
}) => {
  if (options.isSplit) return CreditCard;

  switch (options.paymentMethod) {
    case PaymentMethod.cash:
      return DollarSign;
    default:
      return CreditCard;
  }
};

export const getPaymentStatusIcon = (status?: PaymentStatus | null) => {
  switch (status) {
    case PaymentStatus.pending:
      return Clock;
    case PaymentStatus.processing:
      return AlertTriangle;
    case PaymentStatus.completed:
      return CheckCircle;
    case PaymentStatus.refunded:
      return RefreshCw;
    case PaymentStatus.failed:
    case PaymentStatus.cancelled:
      return AlertTriangle;
    default:
      return AlertCircle;
  }
};

export const renderRatingStars = (rating: number) =>
  Array.from({ length: 5 }, (_, index) => (
    <Star
      key={index}
      className={`h-4 w-4 ${
        index < Math.floor(rating) ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
      }`}
    />
  ));

export const normalizeOrderStatus = (status?: unknown): OrderStatus | null => {
  const key = normalizeKey(status);
  switch (key) {
    case "pending":
      return OrderStatus.pending;
    case "confirmed":
      return OrderStatus.confirmed;
    case "preparing":
      return OrderStatus.preparing;
    case "ready":
      return OrderStatus.ready;
    case "served":
      return OrderStatus.served;
    case "completed":
      return OrderStatus.completed;
    case "cancelled":
    case "canceled":
      return OrderStatus.cancelled;
    default:
      return null;
  }
};

export const normalizeDeliveryStatus = (status?: unknown): DeliveryStatus | null => {
  const key = normalizeKey(status);
  switch (key) {
    case "assigned":
      return DeliveryStatus.assigned;
    case "accepted":
      return DeliveryStatus.accepted;
    case "pickedup":
    case "pickup":
      return DeliveryStatus.pickedUp;
    case "intransit":
    case "ontheway":
    case "delivering":
      return DeliveryStatus.inTransit;
    case "delivered":
      return DeliveryStatus.delivered;
    case "failed":
      return DeliveryStatus.failed;
    case "cancelled":
    case "canceled":
      return DeliveryStatus.cancelled;
    default:
      return null;
  }
};

export const normalizeOrderType = (type?: unknown): OrderType | null => {
  const key = normalizeKey(type);
  switch (key) {
    case "dinein":
    case "dine":
      return OrderType.dineIn;
    case "takeout":
    case "takeaway":
      return OrderType.takeaway;
    case "delivery":
      return OrderType.delivery;
    default:
      return null;
  }
};

export const normalizeReservationStatus = (status?: unknown): ReservationStatus | null => {
  const key = normalizeKey(status);
  switch (key) {
    case "pending":
      return ReservationStatus.pending;
    case "confirmed":
      return ReservationStatus.confirmed;
    case "seated":
    case "checkedin":
      return ReservationStatus.seated;
    case "completed":
      return ReservationStatus.completed;
    case "cancelled":
    case "canceled":
      return ReservationStatus.cancelled;
    case "noshow":
      return ReservationStatus.noShow;
    default:
      return null;
  }
};

export const normalizePaymentStatus = (status?: unknown): PaymentStatus | null => {
  const key = normalizeKey(status);
  switch (key) {
    case "pending":
      return PaymentStatus.pending;
    case "completed":
    case "paid":
    case "succeeded":
      return PaymentStatus.completed;
    case "processing":
      return PaymentStatus.processing;
    case "failed":
      return PaymentStatus.failed;
    case "cancelled":
    case "canceled":
      return PaymentStatus.cancelled;
    case "refunded":
      return PaymentStatus.refunded;
    default:
      return null;
  }
};

export const normalizePurchaseStatus = (status?: unknown): PurchaseOrderStatus | null => {
  const key = normalizeKey(status);
  switch (key) {
    case "draft":
      return PurchaseOrderStatus.draft;
    case "sent":
      return PurchaseOrderStatus.sent;
    case "confirmed":
      return PurchaseOrderStatus.confirmed;
    case "partiallyreceived":
      return PurchaseOrderStatus.partiallyReceived;
    case "received":
      return PurchaseOrderStatus.received;
    case "cancelled":
    case "canceled":
      return PurchaseOrderStatus.cancelled;
    default:
      return null;
  }
};

export const getOrderStatusLabel = (
  status?: OrderStatus | null,
  fallback = "Đang xử lý"
) => {
  switch (status) {
    case OrderStatus.pending:
      return "Chờ xác nhận";
    case OrderStatus.confirmed:
      return "Đã xác nhận";
    case OrderStatus.preparing:
      return "Đang chuẩn bị";
    case OrderStatus.ready:
      return "Sẵn sàng";
    case OrderStatus.served:
      return "Đã phục vụ";
    case OrderStatus.completed:
      return "Hoàn thành";
    case OrderStatus.cancelled:
      return "Đã hủy";
    default:
      return fallback;
  }
};

type ReservationStatusTone = "soft" | "solid";
type ReservationStatusLabelOverrides = Partial<Record<ReservationStatus, string>>;

export const getReservationStatusBadgeConfig = (
  status?: ReservationStatus | null,
  options?: {
    tone?: ReservationStatusTone;
    labels?: ReservationStatusLabelOverrides;
  }
) => {
  const tone = options?.tone ?? "soft";
  const labels = options?.labels ?? {};
  const label = labels[status as ReservationStatus] || getReservationStatusLabel(status, "Không xác định");

  const iconMap: Record<ReservationStatus, React.ComponentType<{ className?: string }>> = {
    [ReservationStatus.pending]: AlertCircle,
    [ReservationStatus.confirmed]: CheckCircle,
    [ReservationStatus.seated]: Users,
    [ReservationStatus.completed]: CheckCircle,
    [ReservationStatus.cancelled]: XCircle,
    [ReservationStatus.noShow]: Ban,
  };

  const variantMap: Partial<Record<ReservationStatus, BadgeVariant>> = {
    [ReservationStatus.cancelled]: "destructive",
    [ReservationStatus.noShow]: "secondary",
  };

  const className = getReservationStatusColor(status, tone);

  return {
    label,
    className,
    icon: status ? iconMap[status] : AlertCircle,
    variant: tone === "solid" ? variantMap[status as ReservationStatus] || "default" : "secondary",
  };
};

export const getInventoryStatusColor = (status: string) => {
  switch (status) {
    case "in-stock":
      return "bg-green-100 text-green-800 border-green-200";
    case "low-stock":
      return "bg-yellow-100 text-yellow-800 border-yellow-200";
    case "out-of-stock":
      return "bg-red-100 text-red-800 border-red-200";
    case "expired":
      return "bg-gray-100 text-gray-800 border-gray-200";
    default:
      return "bg-gray-100 text-gray-800 border-gray-200";
  }
};

export const getInventoryStatusLabel = (status: string) => {
  switch (status) {
    case "in-stock":
      return "Còn hàng";
    case "low-stock":
      return "Sắp hết";
    case "out-of-stock":
      return "Hết hàng";
    case "expired":
      return "Đã hết hạn";
    default:
      return status;
  }
};

export const getReportStatusBadgeConfig = (status: string): BadgeDisplayConfig => {
  switch (normalizeKey(status)) {
    case "completed":
      return { label: "Hoàn thành", className: "text-green-600 border-green-600" };
    case "processing":
      return { label: "Đang xử lý", className: "text-blue-600 border-blue-600" };
    case "scheduled":
      return { label: "Đã lên lịch", className: "text-yellow-600 border-yellow-600" };
    case "failed":
      return { label: "Thất bại", className: "text-red-600 border-red-600" };
    default:
      return { label: "Không xác định", className: "text-gray-600 border-gray-600" };
  }
};

export const getWarehouseReceiptStatusBadgeConfig = (
  status: WarehouseReceiptStatus
): BadgeDisplayConfig => {
  switch (status) {
    case WarehouseReceiptStatus.draft:
      return { label: "Nháp", className: "bg-gray-100 text-gray-800" };
    case WarehouseReceiptStatus.pending:
      return { label: "Chờ duyệt", className: "bg-yellow-100 text-yellow-800" };
    case WarehouseReceiptStatus.approved:
      return { label: "Đã duyệt", className: "bg-blue-100 text-blue-800" };
    case WarehouseReceiptStatus.received:
      return { label: "Đã nhập kho", className: "bg-green-100 text-green-800" };
    case WarehouseReceiptStatus.cancelled:
      return { label: "Đã hủy", className: "bg-red-100 text-red-800" };
    default:
      return { label: String(status), className: "bg-gray-100 text-gray-800" };
  }
};

export const getWarehouseIssueStatusBadgeConfig = (
  status: WarehouseIssueStatus
): BadgeDisplayConfig => {
  switch (status) {
    case WarehouseIssueStatus.draft:
      return { label: "Nháp", className: "bg-gray-100 text-gray-800" };
    case WarehouseIssueStatus.pending:
      return { label: "Chờ duyệt", className: "bg-yellow-100 text-yellow-800" };
    case WarehouseIssueStatus.approved:
      return { label: "Đã duyệt", className: "bg-blue-100 text-blue-800" };
    case WarehouseIssueStatus.issued:
      return { label: "Đã xuất kho", className: "bg-green-100 text-green-800" };
    case WarehouseIssueStatus.cancelled:
      return { label: "Đã hủy", className: "bg-red-100 text-red-800" };
    default:
      return { label: String(status), className: "bg-gray-100 text-gray-800" };
  }
};

export const getWarehouseTransferStatusBadgeConfig = (
  status: WarehouseTransferStatus
): BadgeDisplayConfig => {
  switch (status) {
    case WarehouseTransferStatus.draft:
      return { label: "Nháp", className: "bg-gray-100 text-gray-800" };
    case WarehouseTransferStatus.pending:
      return { label: "Chờ duyệt", className: "bg-yellow-100 text-yellow-800" };
    case WarehouseTransferStatus.approved:
      return { label: "Đã duyệt", className: "bg-blue-100 text-blue-800" };
    case WarehouseTransferStatus.completed:
      return { label: "Hoàn thành", className: "bg-green-100 text-green-800" };
    case WarehouseTransferStatus.cancelled:
      return { label: "Đã hủy", className: "bg-red-100 text-red-800" };
    default:
      return { label: String(status), className: "bg-gray-100 text-gray-800" };
  }
};

export const getInventoryCategoryLabel = (category: string) => {
  switch (category) {
    case "ingredient":
      return "Nguyên liệu";
    case "beverage":
      return "Đồ uống";
    case "packaging":
      return "Bao bì";
    case "equipment":
      return "Thiết bị";
    case "cleaning":
      return "Vệ sinh";
    default:
      return category;
  }
};

export const getPurchaseOrderStatusColor = (status?: PurchaseOrderStatus | null) => {
  switch (status) {
    case PurchaseOrderStatus.draft:
      return "bg-gray-100 text-gray-800";
    case PurchaseOrderStatus.sent:
      return "bg-yellow-100 text-yellow-800";
    case PurchaseOrderStatus.confirmed:
      return "bg-blue-100 text-blue-800";
    case PurchaseOrderStatus.partiallyReceived:
      return "bg-purple-100 text-purple-800";
    case PurchaseOrderStatus.received:
      return "bg-green-100 text-green-800";
    case PurchaseOrderStatus.cancelled:
      return "bg-red-100 text-red-800";
    default:
      return "bg-gray-100 text-gray-800";
  }
};

export const getPurchaseOrderStatusLabel = (
  status?: PurchaseOrderStatus | null,
  fallback = "Không xác định"
) => {
  switch (status) {
    case PurchaseOrderStatus.draft:
      return "Nháp";
    case PurchaseOrderStatus.sent:
      return "Đã gửi";
    case PurchaseOrderStatus.confirmed:
      return "Đã xác nhận";
    case PurchaseOrderStatus.partiallyReceived:
      return "Nhận một phần";
    case PurchaseOrderStatus.received:
      return "Đã nhận";
    case PurchaseOrderStatus.cancelled:
      return "Đã hủy";
    default:
      return fallback;
  }
};

export const getPaymentStatusLabel = (
  status?: PaymentStatus | null,
  fallback = "Đang xử lý"
) => {
  switch (status) {
    case PaymentStatus.pending:
      return "Chờ thanh toán";
    case PaymentStatus.processing:
      return "Đang xử lý";
    case PaymentStatus.completed:
      return "Đã thanh toán";
    case PaymentStatus.failed:
      return "Thất bại";
    case PaymentStatus.cancelled:
      return "Đã hủy";
    case PaymentStatus.refunded:
      return "Đã hoàn tiền";
    default:
      return fallback;
  }
};

export const getDeliveryStatusLabel = (
  status?: DeliveryStatus | null,
  fallback = "Đang xử lý"
) => {
  switch (status) {
    case DeliveryStatus.assigned:
      return "Chờ nhận";
    case DeliveryStatus.accepted:
      return "Đã nhận";
    case DeliveryStatus.pickedUp:
      return "Đã lấy hàng";
    case DeliveryStatus.inTransit:
      return "Đang giao";
    case DeliveryStatus.delivered:
      return "Đã giao";
    case DeliveryStatus.failed:
      return "Thất bại";
    case DeliveryStatus.cancelled:
      return "Đã hủy";
    default:
      return fallback;
  }
};

export const getPurchaseStatusLabel = (
  status?: PurchaseOrderStatus | null,
  fallback = "Đang xử lý"
) => {
  switch (status) {
    case PurchaseOrderStatus.draft:
      return "Nháp";
    case PurchaseOrderStatus.sent:
      return "Đã gửi";
    case PurchaseOrderStatus.confirmed:
      return "Đã xác nhận";
    case PurchaseOrderStatus.partiallyReceived:
      return "Nhận một phần";
    case PurchaseOrderStatus.received:
      return "Đã nhận hàng";
    case PurchaseOrderStatus.cancelled:
      return "Đã hủy";
    default:
      return fallback;
  }
};

export const getOrderStatusVariant = (
  status?: OrderStatus | null,
  fallback: BadgeVariant = "secondary"
): BadgeVariant => {
  switch (status) {
    case OrderStatus.pending:
      return "warning";
    case OrderStatus.cancelled:
      return "danger";
    case OrderStatus.confirmed:
      return "primary-1";
    case OrderStatus.preparing:
      return "warning";
    case OrderStatus.ready:
      return "info";
    case OrderStatus.served:
      return "primary-2";
    case OrderStatus.completed:
      return "success";
    default:
      return fallback;
  }
};

export const getReservationStatusVariant = (
  status?: ReservationStatus | null,
  fallback: BadgeVariant = "secondary"
): BadgeVariant => {
  switch (status) {
    case ReservationStatus.pending:
      return "warning";
    case ReservationStatus.cancelled:
      return "danger";
    case ReservationStatus.noShow:
      return "default";
    case ReservationStatus.confirmed:
      return "info";
    case ReservationStatus.seated:
      return "warning";
    case ReservationStatus.completed:
      return "success";
    default:
      return fallback;
  }
};

export const getPaymentStatusVariant = (
  status?: PaymentStatus | null,
  fallback: BadgeVariant = "secondary"
): BadgeVariant => {
  switch (status) {
    case PaymentStatus.pending:
      return "primary-2";
    case PaymentStatus.processing:
      return "info";
    case PaymentStatus.refunded:
      return "primary-1";
    case PaymentStatus.completed:
      return "success";
    case PaymentStatus.failed:
      return "warning";
    case PaymentStatus.cancelled:
      return "danger";
    default:
      return fallback;
  }
};

export const getPurchaseStatusVariant = (
  status?: PurchaseOrderStatus | null,
  fallback: BadgeVariant = "secondary"
): BadgeVariant => {
  switch (status) {
    case PurchaseOrderStatus.draft:
      return "secondary";
    case PurchaseOrderStatus.cancelled:
      return "destructive";
    case PurchaseOrderStatus.sent:
    case PurchaseOrderStatus.confirmed:
    case PurchaseOrderStatus.partiallyReceived:
    case PurchaseOrderStatus.received:
      return "default";
    default:
      return fallback;
  }
};

export const getDeliveryStatusVariant = (
  status?: DeliveryStatus | null,
  fallback: BadgeVariant = "secondary"
): BadgeVariant => {
  switch (status) {
    case DeliveryStatus.assigned:
      return "secondary";
    case DeliveryStatus.failed:
      return "danger";
    case DeliveryStatus.cancelled:
      return "danger";
    case DeliveryStatus.accepted:
      return "primary-1";
    case DeliveryStatus.pickedUp:
      return "info";
    case DeliveryStatus.inTransit:
      return "warning";
    case DeliveryStatus.delivered:
      return "success";
    default:
      return fallback;
  }
};

export const renderOrderStatusBadge = (status?: OrderStatus | null) => (
  <Badge variant={getOrderStatusVariant(status)}>
    {getOrderStatusLabel(status)}
  </Badge>
);

export const renderReservationStatusBadge = (status?: ReservationStatus | null) => (
  <Badge variant={getReservationStatusVariant(status)}>
    {getReservationStatusLabel(status)}
  </Badge>
);

export const renderPaymentStatusBadge = (status?: PaymentStatus | null) => (
  <Badge variant={getPaymentStatusVariant(status)}>
    {getPaymentStatusLabel(status)}
  </Badge>
);

export const renderDeliveryStatusBadge = (status?: DeliveryStatus | null) => (
  <Badge variant={getDeliveryStatusVariant(status)}>
    {getDeliveryStatusLabel(status)}
  </Badge>
);

export const renderPurchaseStatusBadge = (status?: PurchaseOrderStatus | null) => (
  <Badge variant={getPurchaseStatusVariant(status)}>
    {getPurchaseStatusLabel(status)}
  </Badge>
);

export const renderTableStatusBadge = (status?: TableStatus | null) => {
  let label = "Không xác định";
  let variant: BadgeVariant = "outline";
  let Icon: React.ComponentType<{ className?: string }> | null = null;

  switch (status) {
    case TableStatus.available:
      label = "Trống";
      variant = "success";
      Icon = CheckCircle;
      break;
    case TableStatus.occupied:
      label = "Có khách";
      variant = "danger";
      Icon = Users;
      break;
    case TableStatus.reserved:
      label = "Đã đặt";
      variant = "info";
      Icon = Calendar;
      break;
    case TableStatus.maintenance:
      label = "Bảo trì";
      variant = "warning";
      Icon = AlertTriangle;
      break;
    case TableStatus.outOfOrder:
      label = "Hỏng";
      variant = "danger";
      Icon = AlertTriangle;
      break;
  }

  return (
    <Badge variant={variant}>
      {Icon && <Icon className="mr-1 h-3 w-3" />}
      {label}
    </Badge>
  );
};

export const getUserStatusVariant = (
  status?: UserStatus | null,
  fallback: BadgeVariant = "secondary"
): BadgeVariant => {
  switch (status) {
    case UserStatus.active:
      return "success";
    case UserStatus.inactive:
      return "secondary";
    case UserStatus.banned:
      return "danger";
    case UserStatus.suspended:
      return "warning";
    case UserStatus.pendingVerification:
      return "info";
    case UserStatus.locked:
      return "danger";
    case UserStatus.onLeave:
      return "warning";
    default:
      return fallback;
  }
};

export const getUserStatusLabel = (
  status?: UserStatus | null,
): string => {
  switch (status) {
    case UserStatus.active:
      return "Hoạt động";
    case UserStatus.inactive:
      return "Không hoạt động";
    case UserStatus.banned:
      return "Bị khóa";
    case UserStatus.suspended:
      return "Tạm dừng";
    case UserStatus.pendingVerification:
      return "Chờ xác thực";
    case UserStatus.locked:
      return "Đã khóa";
    case UserStatus.onLeave:
      return "Nghỉ phép";
    default:
      return "Không xác định";
  }
};

export const renderUserStatusBadge = (status?: UserStatus | null) => (
  <Badge variant={getUserStatusVariant(status, "outline")}>
    {getUserStatusLabel(status)}
  </Badge>
);

export const getStaffStatusVariant = (
  status?: StaffStatus | null,
  fallback: BadgeVariant = "secondary"
): BadgeVariant => {
  switch (status) {
    case StaffStatus.active:
      return "success";
    case StaffStatus.inactive:
      return "info";
    case StaffStatus.suspended:
      return "warning";
    case StaffStatus.onLeave:
      return "danger";
    case StaffStatus.terminated:
      return "default";
    default:
      return fallback;
  }
};

export const getStaffStatusLabel = (
  status?: StaffStatus | null,
): string => {
  switch (status) {
    case StaffStatus.active:
      return "Đang làm việc";
    case StaffStatus.inactive:
      return "Tạm nghỉ";
    case StaffStatus.onLeave:
      return "Nghỉ phép";
    case StaffStatus.suspended:
      return "Tạm dừng";
    case StaffStatus.terminated:
      return "Đã nghỉ việc";
    default:
      return "Không xác định";
  }
};

export const renderStaffStatusBadge = (status?: StaffStatus | null) => (
  <Badge variant={getStaffStatusVariant(status, "outline")}>
    {getStaffStatusLabel(status)}
  </Badge>
);

// export function getUserStatus(status: string): { text: string; color: string } {
//   switch (status) {
//     case "active":
//       return { text: "Hoạt động", color: "text-green-500" };
//     case "offline":
//       return { text: "Ngoại tuyến", color: "text-gray-500" };
//     case "idle":
//       return { text: "Không hoạt động", color: "text-yellow-500" };
//     case "invisible":
//       return { text: "Ẩn trạng thái", color: "text-gray-400" };
//     default:
//       return { text: "Không xác định", color: "text-gray-400" };
//   }
// }
//
// export function getTableStatus(status: TableDataColumn['status']) {
//   switch (status) {
//     case 'available':
//       return <Badge className="bg-green-100 text-green-800"><CheckCircle className="w-3 h-3 mr-1" />Trống</Badge>
//     case 'occupied':
//       return <Badge className="bg-red-100 text-red-800"><Users className="w-3 h-3 mr-1" />Có khách</Badge>
//     case 'reserved':
//       return <Badge className="bg-blue-100 text-blue-800"><Calendar className="w-3 h-3 mr-1" />Đã đặt</Badge>
//     case 'maintenance':
//       return <Badge className="bg-gray-100 text-gray-800"><AlertTriangle className="w-3 h-3 mr-1" />Bảo trì</Badge>
//     case 'out_of_order':
//       return <Badge className="bg-red-100 text-red-800"><AlertTriangle className="w-3 h-3 mr-1" />Hỏng</Badge>
//     default:
//       return <Badge variant="outline">Không xác định</Badge>
//   }
// }
