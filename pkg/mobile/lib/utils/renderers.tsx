import React from 'react';
import { TouchableOpacity, View } from 'react-native';
import { Switch } from '@/components/ui/switch';
import { Text } from '@/components/ui/text';
import { Icon } from '@/components/ui/icon';
import { Label } from '@/components/ui/label';
import {
  ChefHat,
  Bell,
  Calendar,
  ChevronRight,
  CreditCard,
  Gift,
  Heart,
  HelpCircle,
  LucideIcon,
  MapPin,
  MessageCircle,
  Receipt,
  Settings,
  UtensilsCrossed,
  User as UserIcon,
  Users,
} from 'lucide-react-native';
import { cn } from '@/lib/utils';
import {
  DeliveryStatus,
  NotificationType,
  OrderStatus,
  OrderType,
  PaymentMethod,
  PaymentStatus,
  PurchaseOrderStatus,
  ReservationStatus,
  RestaurantStatus,
  TableStatus,
  UserRole,
} from '@/lib/interfaces';

export type BadgeVariant = 'default' | 'secondary' | 'destructive';
export type ExtendedBadgeVariant = BadgeVariant | 'outline';

export const normalizeKey = (value: unknown) =>
  String(value ?? '')
    .trim()
    .replace(/[_\s-]/g, '')
    .toLowerCase();

type AddressTagOption = {
  value: string;
  label: string;
};

const addressTagOptions: AddressTagOption[] = [
  { value: 'home', label: 'Nhà riêng' },
  { value: 'company', label: 'Công ty' },
  { value: 'office', label: 'Văn phòng' },
  { value: 'other', label: 'Khác' },
];

export const getAddressTagOptions = () => addressTagOptions;

export const getAddressTagValue = (value?: string | null): string | null => {
  const key = normalizeKey(value);
  switch (key) {
    case 'home':
      return 'home';
    case 'company':
      return 'company';
    case 'office':
      return 'office';
    case 'other':
      return 'other';
    default:
      return null;
  }
};

export const getAddressTagLabel = (value?: string | null, fallback = 'Khác') => {
  const normalized = getAddressTagValue(value);
  const matched = addressTagOptions.find((option) => option.value === normalized);
  return matched?.label ?? fallback;
};

export const normalizeOrderStatus = (status?: unknown): OrderStatus | null => {
  const key = normalizeKey(status);
  switch (key) {
    case 'pending':
      return OrderStatus.pending;
    case 'confirmed':
      return OrderStatus.confirmed;
    case 'preparing':
      return OrderStatus.preparing;
    case 'ready':
      return OrderStatus.ready;
    case 'served':
      return OrderStatus.served;
    case 'completed':
      return OrderStatus.completed;
    case 'cancelled':
    case 'canceled':
      return OrderStatus.cancelled;
    default:
      return null;
  }
};

export const normalizeDeliveryStatus = (status?: unknown): DeliveryStatus | null => {
  const key = normalizeKey(status);
  switch (key) {
    case 'assigned':
      return DeliveryStatus.assigned;
    case 'accepted':
      return DeliveryStatus.accepted;
    case 'pickedup':
    case 'pickup':
      return DeliveryStatus.pickedUp;
    case 'intransit':
    case 'ontheway':
    case 'delivering':
      return DeliveryStatus.inTransit;
    case 'delivered':
      return DeliveryStatus.delivered;
    case 'failed':
      return DeliveryStatus.failed;
    case 'cancelled':
    case 'canceled':
      return DeliveryStatus.cancelled;
    default:
      return null;
  }
};

export const normalizeTableStatus = (status?: unknown): TableStatus | null => {
  const key = normalizeKey(status);
  switch (key) {
    case 'available':
      return TableStatus.available;
    case 'occupied':
      return TableStatus.occupied;
    case 'reserved':
      return TableStatus.reserved;
    case 'maintenance':
      return TableStatus.maintenance;
    case 'outoforder':
      return TableStatus.outOfOrder;
    default:
      return null;
  }
};

export const normalizeOrderType = (type?: unknown): OrderType | null => {
  const key = normalizeKey(type);
  switch (key) {
    case 'dinein':
    case 'dine':
      return OrderType.dineIn;
    case 'takeout':
    case 'takeaway':
      return OrderType.takeaway;
    case 'delivery':
      return OrderType.delivery;
    default:
      return null;
  }
};

export const normalizeReservationStatus = (status?: unknown): ReservationStatus | null => {
  const key = normalizeKey(status);
  switch (key) {
    case 'pending':
      return ReservationStatus.pending;
    case 'confirmed':
      return ReservationStatus.confirmed;
    case 'seated':
    case 'checkedin':
      return ReservationStatus.seated;
    case 'completed':
      return ReservationStatus.completed;
    case 'cancelled':
    case 'canceled':
      return ReservationStatus.cancelled;
    case 'noshow':
      return ReservationStatus.noShow;
    default:
      return null;
  }
};

export const normalizePaymentStatus = (status?: unknown): PaymentStatus | null => {
  const key = normalizeKey(status);
  switch (key) {
    case 'pending':
      return PaymentStatus.pending;
    case 'completed':
    case 'paid':
    case 'succeeded':
      return PaymentStatus.completed;
    case 'processing':
      return PaymentStatus.processing;
    case 'failed':
      return PaymentStatus.failed;
    case 'cancelled':
    case 'canceled':
      return PaymentStatus.cancelled;
    case 'refunded':
      return PaymentStatus.refunded;
    default:
      return null;
  }
};

export const normalizePurchaseStatus = (status?: unknown): PurchaseOrderStatus | null => {
  const key = normalizeKey(status);
  switch (key) {
    case 'draft':
      return PurchaseOrderStatus.draft;
    case 'sent':
      return PurchaseOrderStatus.sent;
    case 'confirmed':
      return PurchaseOrderStatus.confirmed;
    case 'partiallyreceived':
      return PurchaseOrderStatus.partiallyReceived;
    case 'received':
      return PurchaseOrderStatus.received;
    case 'cancelled':
    case 'canceled':
      return PurchaseOrderStatus.cancelled;
    default:
      return null;
  }
};

export const getOrderStatusLabel = (
  status?: OrderStatus | null,
  fallback = 'Đang xử lý'
) => {
  switch (status) {
    case OrderStatus.pending:
      return 'Chờ xác nhận';
    case OrderStatus.confirmed:
      return 'Đã xác nhận';
    case OrderStatus.preparing:
      return 'Đang chuẩn bị';
    case OrderStatus.ready:
      return 'Sẵn sàng';
    case OrderStatus.served:
      return 'Đã phục vụ';
    case OrderStatus.completed:
      return 'Hoàn thành';
    case OrderStatus.cancelled:
      return 'Đã hủy';
    default:
      return fallback;
  }
};

export const getOrderTypeLabel = (type?: OrderType | null, fallback = 'Đặt món') => {
  switch (type) {
    case OrderType.dineIn:
      return 'Tại chỗ';
    case OrderType.takeaway:
      return 'Mang đi';
    case OrderType.delivery:
      return 'Giao hàng';
    default:
      return fallback;
  }
};

export const getOrderTypeDetailLabel = (type?: OrderType | null, fallback = 'Đơn hàng') => {
  switch (type) {
    case OrderType.dineIn:
      return 'Tại nhà hàng';
    case OrderType.takeaway:
      return 'Mang đi';
    case OrderType.delivery:
      return 'Giao hàng';
    default:
      return fallback;
  }
};

export const getPaymentStatusLabel = (
  status?: PaymentStatus | null,
  fallback = 'Đang xử lý'
) => {
  switch (status) {
    case PaymentStatus.pending:
      return 'Chờ thanh toán';
    case PaymentStatus.completed:
      return 'Đã thanh toán';
    case PaymentStatus.failed:
      return 'Thất bại';
    case PaymentStatus.processing:
      return 'Đang xử lý';
    case PaymentStatus.cancelled:
      return 'Đã hủy';
    case PaymentStatus.refunded:
      return 'Đã hoàn tiền';
    default:
      return fallback;
  }
};

export const getPaymentMethodLabel = (
  method?: PaymentMethod | null,
  fallback: string | null = null
) => {
  switch (method) {
    case PaymentMethod.cash:
      return 'Tiền mặt';
    case PaymentMethod.card:
      return 'Thẻ';
    case PaymentMethod.bankTransfer:
      return 'Chuyển khoản';
    case PaymentMethod.momo:
      return 'Momo';
    case PaymentMethod.zalopay:
      return 'ZaloPay';
    case PaymentMethod.viettelpay:
      return 'ViettelPay';
    case PaymentMethod.vnpay:
      return 'VNPay';
    case PaymentMethod.shopeepay:
      return 'ShopeePay';
    case PaymentMethod.paypal:
      return 'PayPal';
    default:
      return fallback;
  }
};

export const getDeliveryStatusLabel = (
  status?: DeliveryStatus | null,
  fallback = 'Đang xử lý'
) => {
  switch (status) {
    case DeliveryStatus.assigned:
      return 'Chờ nhận'; // 'Đã phân công';
    case DeliveryStatus.accepted:
      return 'Đã nhận';
    case DeliveryStatus.pickedUp:
      return 'Đã lấy hàng';
    case DeliveryStatus.inTransit:
      return 'Đang giao';
    case DeliveryStatus.delivered:
      return 'Đã giao';
    case DeliveryStatus.failed:
      return 'Thất bại';
    case DeliveryStatus.cancelled:
      return 'Đã hủy';
    default:
      return fallback;
  }
};

export const getTableStatusLabel = (status?: TableStatus | null, fallback = 'Không xác định') => {
  switch (status) {
    case TableStatus.available:
      return 'Trống';
    case TableStatus.occupied:
      return 'Có khách';
    case TableStatus.reserved:
      return 'Đã đặt';
    case TableStatus.maintenance:
      return 'Bảo trì';
    case TableStatus.outOfOrder:
      return 'Ngưng';
    default:
      return fallback;
  }
};

export const getTableStatusVariant = (
  status?: TableStatus | null,
  fallback: ExtendedBadgeVariant = 'secondary'
): ExtendedBadgeVariant => {
  switch (status) {
    case TableStatus.available:
      return 'secondary';
    case TableStatus.occupied:
      return 'default';
    case TableStatus.reserved:
      return 'outline';
    case TableStatus.maintenance:
    case TableStatus.outOfOrder:
      return 'destructive';
    default:
      return fallback;
  }
};

export const getPurchaseStatusLabel = (
  status?: PurchaseOrderStatus | null,
  fallback = 'Đang xử lý'
) => {
  switch (status) {
    case PurchaseOrderStatus.draft:
      return 'Nháp';
    case PurchaseOrderStatus.sent:
      return 'Đã gửi';
    case PurchaseOrderStatus.confirmed:
      return 'Đã xác nhận';
    case PurchaseOrderStatus.partiallyReceived:
      return 'Nhận một phần';
    case PurchaseOrderStatus.received:
      return 'Đã nhận hàng';
    case PurchaseOrderStatus.cancelled:
      return 'Đã hủy';
    default:
      return fallback;
  }
};

export const getReservationStatusLabelCustomer = (
  status?: ReservationStatus | null,
  fallback = 'Đang xử lý'
) => {
  switch (status) {
    case ReservationStatus.pending:
      return 'Chờ xác nhận';
    case ReservationStatus.confirmed:
      return 'Đã xác nhận';
    case ReservationStatus.seated:
      return 'Đã check-in';
    case ReservationStatus.completed:
      return 'Hoàn thành';
    case ReservationStatus.cancelled:
      return 'Đã hủy';
    case ReservationStatus.noShow:
      return 'Không đến';
    default:
      return fallback;
  }
};

export const getReservationStatusLabelDetail = (
  status?: ReservationStatus | null,
  fallback = 'Đang xử lý'
) => {
  switch (status) {
    case ReservationStatus.pending:
      return 'Chờ xác nhận';
    case ReservationStatus.confirmed:
      return 'Đã xác nhận';
    case ReservationStatus.seated:
      return 'Đang phục vụ';
    case ReservationStatus.completed:
      return 'Hoàn thành';
    case ReservationStatus.cancelled:
      return 'Đã hủy';
    case ReservationStatus.noShow:
      return 'Không đến';
    default:
      return fallback;
  }
};

export const getReservationStatusLabelStaff = (
  status?: ReservationStatus | null,
  fallback = 'Đang xử lý'
) => {
  switch (status) {
    case ReservationStatus.pending:
      return 'Chờ xác nhận';
    case ReservationStatus.confirmed:
      return 'Đã xác nhận';
    case ReservationStatus.seated:
      return 'Đang ngồi';
    case ReservationStatus.completed:
      return 'Hoàn thành';
    case ReservationStatus.cancelled:
      return 'Đã hủy';
    case ReservationStatus.noShow:
      return 'Không đến';
    default:
      return fallback;
  }
};

export const getReservationStatusLabelOrder = (
  status?: ReservationStatus | null,
  fallback = 'Đang xử lý'
) => {
  switch (status) {
    case ReservationStatus.pending:
      return 'Chờ xác nhận';
    case ReservationStatus.confirmed:
      return 'Đã xác nhận';
    case ReservationStatus.seated:
      return 'Đã vào bàn';
    case ReservationStatus.completed:
      return 'Hoàn thành';
    case ReservationStatus.cancelled:
      return 'Đã hủy';
    case ReservationStatus.noShow:
      return 'Không đến';
    default:
      return fallback;
  }
};

export const getOrderStatusLabelRaw = (status?: string | null, fallback = '') => {
  const key = normalizeKey(status);
  switch (key) {
    case 'pending':
      return 'Chờ xác nhận';
    case 'confirmed':
      return 'Đã xác nhận';
    case 'preparing':
      return 'Đang chuẩn bị';
    case 'ready':
      return 'Sẵn sàng';
    case 'delivering':
      return 'Đang giao';
    case 'completed':
      return 'Hoàn thành';
    case 'cancelled':
    case 'canceled':
      return 'Đã hủy';
    default:
      return fallback;
  }
};

export const getOrderTypeLabelRaw = (type?: string | null, fallback = '') => {
  const key = normalizeKey(type);
  switch (key) {
    case 'dinein':
      return 'Tại nhà hàng';
    case 'takeout':
      return 'Mang đi';
    case 'delivery':
      return 'Giao hàng';
    default:
      return fallback;
  }
};

export const getOrderStatusVariant = (
  status?: OrderStatus | null,
  fallback: BadgeVariant = 'secondary'
): BadgeVariant => {
  switch (status) {
    case OrderStatus.pending:
      return 'secondary';
    case OrderStatus.cancelled:
      return 'destructive';
    case OrderStatus.confirmed:
    case OrderStatus.preparing:
    case OrderStatus.ready:
    case OrderStatus.served:
    case OrderStatus.completed:
      return 'default';
    default:
      return fallback;
  }
};

export const getReservationStatusVariant = (
  status?: ReservationStatus | null,
  fallback: BadgeVariant = 'secondary'
): BadgeVariant => {
  switch (status) {
    case ReservationStatus.pending:
      return 'secondary';
    case ReservationStatus.cancelled:
    case ReservationStatus.noShow:
      return 'destructive';
    case ReservationStatus.confirmed:
    case ReservationStatus.seated:
    case ReservationStatus.completed:
      return 'default';
    default:
      return fallback;
  }
};

export const getPaymentStatusVariant = (
  status?: PaymentStatus | null,
  fallback: BadgeVariant = 'secondary'
): BadgeVariant => {
  switch (status) {
    case PaymentStatus.pending:
    case PaymentStatus.processing:
    case PaymentStatus.refunded:
      return 'secondary';
    case PaymentStatus.completed:
      return 'default';
    case PaymentStatus.failed:
    case PaymentStatus.cancelled:
      return 'destructive';
    default:
      return fallback;
  }
};

export const getPurchaseStatusVariant = (
  status?: PurchaseOrderStatus | null,
  fallback: BadgeVariant = 'secondary'
): BadgeVariant => {
  switch (status) {
    case PurchaseOrderStatus.draft:
      return 'secondary';
    case PurchaseOrderStatus.cancelled:
      return 'destructive';
    case PurchaseOrderStatus.sent:
    case PurchaseOrderStatus.confirmed:
    case PurchaseOrderStatus.partiallyReceived:
    case PurchaseOrderStatus.received:
      return 'default';
    default:
      return fallback;
  }
};

export const getDeliveryStatusVariant = (
  status?: DeliveryStatus | null,
  fallback: BadgeVariant = 'secondary'
): BadgeVariant => {
  switch (status) {
    case DeliveryStatus.assigned:
      return 'secondary';
    case DeliveryStatus.failed:
    case DeliveryStatus.cancelled:
      return 'destructive';
    case DeliveryStatus.accepted:
    case DeliveryStatus.pickedUp:
    case DeliveryStatus.inTransit:
    case DeliveryStatus.delivered:
      return 'default';
    default:
      return fallback;
  }
};

export const getOrderStatusVariantRaw = (
  status?: string | null,
  fallback: BadgeVariant = 'default'
): BadgeVariant => {
  const key = normalizeKey(status);
  switch (key) {
    case 'pending':
      return 'secondary';
    case 'cancelled':
    case 'canceled':
      return 'destructive';
    case 'confirmed':
    case 'preparing':
    case 'ready':
    case 'delivering':
    case 'completed':
      return 'default';
    default:
      return fallback;
  }
};

export const getDeliveryStatusPriority = (status?: DeliveryStatus | null, fallback = 99) => {
  switch (status) {
    case DeliveryStatus.inTransit:
      return 1;
    case DeliveryStatus.pickedUp:
      return 2;
    case DeliveryStatus.accepted:
      return 3;
    case DeliveryStatus.assigned:
      return 4;
    case DeliveryStatus.delivered:
      return 5;
    case DeliveryStatus.failed:
      return 6;
    case DeliveryStatus.cancelled:
      return 7;
    default:
      return fallback;
  }
};

export const getDeliveryNextStatus = (status: DeliveryStatus) => {
  switch (status) {
    case DeliveryStatus.accepted:
      return DeliveryStatus.pickedUp;
    case DeliveryStatus.pickedUp:
      return DeliveryStatus.inTransit;
    case DeliveryStatus.inTransit:
      return DeliveryStatus.delivered;
    default:
      return null;
  }
};

export const getDeliveryActionLabel = (status: DeliveryStatus) => {
  switch (status) {
    case DeliveryStatus.accepted:
      return 'Đã lấy hàng';
    case DeliveryStatus.pickedUp:
      return 'Bắt đầu giao';
    case DeliveryStatus.inTransit:
      return 'Hoàn tất giao';
    default:
      return 'Cập nhật';
  }
};

export const isDeliveryStatusActive = (status?: DeliveryStatus | null) => {
  switch (status) {
    case DeliveryStatus.accepted:
    case DeliveryStatus.pickedUp:
    case DeliveryStatus.inTransit:
      return true;
    default:
      return false;
  }
};

export const isDeliveryStatusCompleted = (status?: DeliveryStatus | null) => {
  switch (status) {
    case DeliveryStatus.delivered:
    case DeliveryStatus.failed:
    case DeliveryStatus.cancelled:
      return true;
    default:
      return false;
  }
};

export const getTrackingMarkerColor = (role?: UserRole | string | null) => {
  const key = normalizeKey(role);
  switch (key) {
    case 'delivery':
      return '#FFD400';
    case 'customer':
      return '#22C55E';
    default:
      return '#22C55E';
  }
};

export const getChatTypeLabel = (type?: string | null, fallback = 'Khác') => {
  const key = normalizeKey(type);
  switch (key) {
    case 'support':
      return 'Hỗ trợ';
    case 'manager':
      return 'Quản lý';
    case 'chef':
      return 'Đầu bếp';
    default:
      return fallback;
  }
};

export const getChatTypeBadgeClassName = (type?: string | null) => {
  const key = normalizeKey(type);
  switch (key) {
    case 'support':
      return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
    case 'manager':
      return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200';
    case 'chef':
      return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200';
    default:
      return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
  }
};

export const getChatTypeIconClassName = (type?: string | null) => {
  const key = normalizeKey(type);
  switch (key) {
    case 'support':
      return 'h-3 w-3 text-blue-600';
    case 'manager':
      return 'h-3 w-3 text-purple-600';
    case 'chef':
      return 'h-3 w-3 text-orange-600';
    default:
      return 'h-3 w-3 text-gray-600';
  }
};

export const getChatTypeIcon = (type?: string | null): LucideIcon => {
  const key = normalizeKey(type);
  switch (key) {
    case 'support':
      return Users;
    case 'manager':
      return UserIcon;
    case 'chef':
      return ChefHat;
    default:
      return MessageCircle;
  }
};

export const getBookingStatusLabel = (status?: string | null, fallback = 'Chờ xác nhận') => {
  const key = normalizeKey(status);
  switch (key) {
    case 'completed':
      return 'Hoàn thành';
    case 'cancelled':
    case 'canceled':
      return 'Đã hủy';
    case 'confirmed':
      return 'Đã xác nhận';
    default:
      return fallback;
  }
};

export const getBookingStatusBadgeClassName = (status?: string | null) => {
  const key = normalizeKey(status);
  switch (key) {
    case 'completed':
      return 'bg-green-100 px-2 py-1 rounded-full';
    case 'cancelled':
    case 'canceled':
      return 'bg-red-100 px-2 py-1 rounded-full';
    case 'confirmed':
      return 'bg-blue-100 px-2 py-1 rounded-full';
    default:
      return 'bg-gray-100 px-2 py-1 rounded-full';
  }
};

export const getBookingStatusTextClassName = (status?: string | null) => {
  const key = normalizeKey(status);
  switch (key) {
    case 'completed':
      return 'text-green-800 text-xs';
    case 'cancelled':
    case 'canceled':
      return 'text-red-800 text-xs';
    case 'confirmed':
      return 'text-blue-800 text-xs';
    default:
      return 'text-gray-800 text-xs';
  }
};

export const getBookingStatusVariant = (
  status?: string | null,
  fallback: BadgeVariant = 'secondary'
): BadgeVariant => {
  const key = normalizeKey(status);
  switch (key) {
    case 'completed':
      return 'default';
    case 'cancelled':
    case 'canceled':
      return 'destructive';
    case 'confirmed':
      return 'default';
    default:
      return fallback;
  }
};

export type HomeQuickActionKey = 'reservation' | 'menu' | 'promotions' | 'orders';
export type HeaderHeight = 'compact' | 'normal' | 'large';
export type HeaderAlignment = 'start' | 'center' | 'end' | 'between' | 'around';

export type ProfileQuickActionKey =
  | 'favorites'
  | 'promotions'
  | 'payment'
  | 'address'
  | 'receipt'
  | 'notifications'
  | 'reservations'
  | 'settings';

export type ProfileMenuKey =
  | 'accountSettings'
  | 'notifications'
  | 'paymentHistory'
  | 'supportAbout'
  | 'supportChat';

export const getHeaderHeightClassName = (height?: HeaderHeight) => {
  switch (height) {
    case 'compact':
      return 'pt-12 pb-2';
    case 'large':
      return 'pt-20 pb-6';
    default:
      return 'pt-16 pb-4';
  }
};

export const getHeaderPaddingClassName = ({
  paddingTop,
  paddingBottom,
  paddingHorizontal,
}: {
  paddingTop?: number;
  paddingBottom?: number;
  paddingHorizontal?: number;
}) => {
  const pt = paddingTop ? `pt-${paddingTop}` : '';
  const pb = paddingBottom ? `pb-${paddingBottom}` : '';
  const px = `px-${paddingHorizontal ?? 4}`;
  return `${pt} ${pb} ${px}`.trim();
};

export const getHeaderAlignmentClassName = (alignment?: HeaderAlignment) => {
  switch (alignment) {
    case 'start':
      return 'justify-start';
    case 'end':
      return 'justify-end';
    case 'between':
      return 'justify-between';
    case 'around':
      return 'justify-around';
    default:
      return 'justify-center';
  }
};

export const getRestaurantStatusLabel = (
  status?: RestaurantStatus | null,
  fallback = 'Tạm đóng'
) => {
  switch (status) {
    case RestaurantStatus.active:
      return 'Đang mở';
    case RestaurantStatus.maintenance:
      return 'Bảo trì';
    case RestaurantStatus.closed:
      return 'Đóng cửa';
    case RestaurantStatus.inactive:
      return 'Tạm đóng';
    default:
      return fallback;
  }
};

export const getRestaurantStatusVariant = (
  status?: RestaurantStatus | null,
  fallback: BadgeVariant = 'secondary'
) => {
  switch (status) {
    case RestaurantStatus.active:
      return 'default';
    case RestaurantStatus.closed:
      return 'destructive';
    case RestaurantStatus.maintenance:
    case RestaurantStatus.inactive:
      return 'secondary';
    default:
      return fallback;
  }
};

export const getHomeQuickActionIcon = (
  key?: HomeQuickActionKey | string
): LucideIcon => {
  switch (key) {
    case 'reservation':
      return Calendar;
    case 'menu':
      return UtensilsCrossed;
    case 'promotions':
      return Gift;
    case 'orders':
      return Receipt;
    default:
      return UtensilsCrossed;
  }
};

export const getProfileQuickActionIcon = (
  key?: ProfileQuickActionKey | string
): LucideIcon => {
  switch (key) {
    case 'favorites':
      return Heart;
    case 'promotions':
      return Gift;
    case 'payment':
      return CreditCard;
    case 'address':
      return MapPin;
    case 'receipt':
      return Receipt;
    case 'notifications':
      return Bell;
    case 'reservations':
      return Calendar;
    case 'settings':
      return Settings;
    default:
      return Settings;
  }
};

export const getProfileMenuIcon = (
  key?: ProfileMenuKey | string
): LucideIcon => {
  switch (key) {
    case 'accountSettings':
      return Settings;
    case 'notifications':
      return Bell;
    case 'paymentHistory':
      return Receipt;
    case 'supportAbout':
      return HelpCircle;
    case 'supportChat':
      return MessageCircle;
    default:
      return Settings;
  }
};

export const getNotificationIcon = (type: NotificationType) => {
  switch (type) {
    case NotificationType.reservationConfirmed:
      return '\u2705';
    case NotificationType.promotionCreated:
      return '\uD83C\uDF89';
    case NotificationType.orderReady:
      return '\uD83C\uDF5C';
    case NotificationType.newReview:
      return '\u2B50';
    case NotificationType.orderPaymentSuccess:
      return '\uD83C\uDFC6';
    default:
      return '\uD83D\uDD14';
  }
};
