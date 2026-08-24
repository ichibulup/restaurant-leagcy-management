// import { DrawerActions, useNavigation } from '@react-navigation/native';

// export const toggleDrawer = (navigation) => {}
// 	navigation.dispatch(DrawerActions.toggleDrawer());
// }
import type { User as SupabaseUser } from '@supabase/supabase-js';
import { appGlobal } from 'lib/constants';
import {
  AuthProvider,
  PaymentStatus,
  ReservationStatus,
  UserActivityStatus,
  UserRole,
  UserStatus,
} from '@/lib/interfaces';
import { normalizePaymentStatus, normalizeReservationStatus } from '@/lib/utils/renderers';
import type {
  Address,
  Delivery,
  DeliveryStaff,
  Order,
  OrderItem,
  OrganizationShortly,
  Payment,
  PurchaseOrder,
  Reservation,
  RestaurantShortly,
  User,
} from '@/lib/interfaces';
import { format } from 'date-fns';

export interface FormatUtils {
  formatCurrency(value: number, currency: string): string;
  formatDate(date: Date): string;
}

export interface FormatCurrencyProps {
  value: number | string;
  currency?: string;
  locales?: string;
}

export interface FormatDateTimeProps {
  date: Date | string;
  locales?: string;
}

export type DateInputValue = unknown;

export interface FormatDateByLocaleProps {
  value: DateInputValue;
  locales?: string;
  options: Intl.DateTimeFormatOptions;
  fallback?: string;
}

export function formatCurrency({
  value,
  currency = appGlobal.currency,
  locales = appGlobal.locales,
}: FormatCurrencyProps) {
  const numeric = typeof value === 'string' ? parseFloat(value) : value;
  return new Intl.NumberFormat(locales, {
    style: 'currency',
    currency,
  }).format(numeric || 0);

  // return new Intl.NumberFormat(locales, {
  //   style: "currency",
  //   currency,
  // }).format(value)

  // const formatCurrency = (amount: number) => {
  //   return new Intl.NumberFormat('vi-VN', {
  //     style: 'currency',
  //     currency: 'VND'
  //   }).format(amount);
  // };
}

export function formatDateTime({ date, locales: _locales = appGlobal.locales }: FormatDateTimeProps) {
  const dateValue = toDateValue(date);
  if (!dateValue) return '';
  return format(dateValue, 'HH:mm dd/MM/yyyy');

  // const object = typeof date === 'string' ? new Date(date) : date;
  // return new Intl.DateTimeFormat(locales, {
  //   year: 'numeric',
  //   month: 'numeric',
  //   day: 'numeric',
  //   hour: 'numeric',
  //   minute: 'numeric',
  //   second: 'numeric',
  // }).format(object);

  // return new Intl.DateTimeFormat("vi-VN", {
  //   year: "numeric",
  //   month: "long",
  //   day: "numeric",
  // }).format(date)
}

export const toDateValue = (value: DateInputValue): Date | null => {
  return toDate(value);
};

export const formatDateByLocale = ({
  value,
  locales = appGlobal.locales,
  options,
  fallback = '',
}: FormatDateByLocaleProps): string => {
  const dateValue = toDateValue(value);
  if (!dateValue) return fallback;
  return new Intl.DateTimeFormat(locales, options).format(dateValue);
};

export const formatDateViLong = (value: DateInputValue, fallback = 'Không rõ ngày') => {
  return formatDateByLocale({
    value,
    locales: 'vi-VN',
    options: {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    },
    fallback,
  });
};

export const formatDateViShort = (value: DateInputValue, fallback = 'Không rõ ngày') => {
  return formatDateByLocale({
    value,
    locales: 'vi-VN',
    options: {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    },
    fallback,
  });
};

export const formatTimeViHourMinute = (value: DateInputValue, fallback = '--:--') => {
  return formatDateByLocale({
    value,
    locales: 'vi-VN',
    options: {
      hour: '2-digit',
      minute: '2-digit',
    },
    fallback,
  });
};

export const formatTime24h = (value: DateInputValue, fallback = '') => {
  return formatDateByLocale({
    value,
    locales: 'vi-VN',
    options: {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    },
    fallback,
  });
};

export const formatDateTimeVi = (value: DateInputValue, fallback = '---') => {
  return formatDateByLocale({
    value,
    locales: 'vi-VN',
    options: {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    },
    fallback,
  });
};

export const formatVndCurrency = (value: number | string) => {
  return formatCurrency({ value, currency: 'VND' });
};

export function getUserName(user: User | null | undefined): string {
  return user
    ? user?.fullName ||
        (user?.firstName && user?.lastName ? `${user?.firstName} ${user?.lastName}` : null) ||
        'User Account'
    : 'Visitor Account';
}

export function getSupabaseUserName(user: SupabaseUser): string {
  return user
    ? user?.user_metadata?.full_name ||
        user?.user_metadata?.name ||
        (user?.user_metadata?.first_name && user?.user_metadata?.last_name
          ? `${user?.user_metadata?.first_name} ${user?.user_metadata?.last_name}`
          : null) ||
        'User Account'
    : 'Visitor Account';
}

type SupabaseMeta = Record<string, any>;

const hasOwn = (obj: SupabaseMeta, key: string) => Object.prototype.hasOwnProperty.call(obj, key);

const getValue = (obj: SupabaseMeta, ...keys: string[]) => {
  for (const key of keys) {
    if (hasOwn(obj, key)) {
      return obj[key];
    }
  }
  return undefined;
};

const toDate = (value: unknown): Date | null => {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value as string);
  return Number.isNaN(date.getTime()) ? null : date;
};

const toNumber = (value: unknown, fallback = 0): number => {
  if (value === null || value === undefined) return fallback;
  const num = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(num) ? num : fallback;
};

const toOptionalNumber = (value: unknown): number | null => {
  if (value === null || value === undefined) return null;
  const num = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(num) ? num : null;
};

const toBoolean = (value: unknown, fallback = false): boolean => {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'string') {
    if (value.toLowerCase() === 'true') return true;
    if (value.toLowerCase() === 'false') return false;
  }
  if (typeof value === 'number') return value !== 0;
  if (value === null || value === undefined) return fallback;
  return Boolean(value);
};

const toEnumValue = <T extends Record<string, string>>(
  enumObj: T,
  value: unknown,
  fallback: T[keyof T]
): T[keyof T] => {
  if (typeof value === 'string' && Object.values(enumObj).includes(value as T[keyof T])) {
    return value as T[keyof T];
  }
  return fallback;
};

const isAuthProvider = (value: unknown): value is AuthProvider =>
  typeof value === 'string' && Object.values(AuthProvider).includes(value as AuthProvider);

const normalizeProviders = (value: unknown): AuthProvider[] => {
  if (Array.isArray(value)) {
    return value.filter(isAuthProvider);
  }
  if (isAuthProvider(value)) {
    return [value];
  }
  return [];
};

const toArray = (value: unknown): any[] => (Array.isArray(value) ? value : []);

const getMetaObject = (value: unknown): SupabaseMeta | null => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  return value as SupabaseMeta;
};

const toStringOrEmpty = (value: unknown): string => {
  if (value === null || value === undefined) return '';
  return String(value);
};

const toOptionalString = (value: unknown): string | undefined => {
  if (typeof value === 'string') return value;
  return undefined;
};

const toNonEmptyString = (value: unknown): string | null => {
  const str = toOptionalString(value);
  if (!str) return null;
  const trimmed = str.trim();
  return trimmed ? trimmed : null;
};

const getIdFromObject = (value: unknown): string | null => {
  const obj = getMetaObject(value);
  if (!obj) return null;
  return toNonEmptyString(obj.id);
};

export const getMetadataId = (
  appMeta: Record<string, any>,
  snakeKey: string,
  camelKey: string,
  objectKey: string
) => {
  const direct = toNonEmptyString(appMeta[snakeKey] ?? appMeta[camelKey]);
  if (direct) return direct;
  return getIdFromObject(appMeta[objectKey]);
};

export const unwrapApiData = <T>(data: unknown): T | null => {
  if (!data) return null;
  const payload = (data as { data?: T }).data;
  return (payload ?? data) as T;
};

export const normalizeOrganizationShortly = (value: unknown): OrganizationShortly | null => {
  const obj = getMetaObject(value);
  if (!obj) return null;

  const id = toNonEmptyString(obj.id);
  const name = toNonEmptyString(obj.name);
  if (!id || !name) return null;

  return {
    id,
    name,
    code: toStringOrEmpty(obj.code),
    logoUrl: toOptionalString(obj.logo_url) ?? toOptionalString(obj.logoUrl),
    description: toOptionalString(obj.description),
  };
};

export const normalizeRestaurantShortly = (value: unknown): RestaurantShortly | null => {
  const obj = getMetaObject(value);
  if (!obj) return null;

  const id = toNonEmptyString(obj.id);
  const name = toNonEmptyString(obj.name);
  if (!id || !name) return null;

  return {
    id,
    name,
    code: toStringOrEmpty(obj.code),
    logoUrl: toOptionalString(obj.logo_url) ?? toOptionalString(obj.logoUrl),
    description: toOptionalString(obj.description),
  };
};

export function normalizeUserFromSupabase(user: SupabaseUser): User {
  const meta = (user.user_metadata ?? {}) as SupabaseMeta;
  const appMeta = (user.app_metadata ?? {}) as SupabaseMeta;

  const email = (user.email ?? getValue(meta, 'email') ?? '') as string;
  const emailNormalized = String(
    getValue(meta, 'email_normalized', 'emailNormalized') ?? email ?? ''
  ).toLowerCase();

  const firstName = (getValue(meta, 'first_name', 'firstName') ?? null) as string | null;
  const lastName = (getValue(meta, 'last_name', 'lastName') ?? null) as string | null;
  const fullNameValue = getValue(meta, 'full_name', 'fullName', 'name');
  const fullName =
    fullNameValue !== undefined
      ? String(fullNameValue ?? '').trim() || null
      : [firstName, lastName].filter(Boolean).join(' ') || null;

  const phoneNumber = (getValue(meta, 'phone_number', 'phoneNumber') ?? user.phone ?? null) as
    | string
    | null;
  const phoneCode = (getValue(meta, 'phone_code', 'phoneCode') ?? null) as string | null;

  const avatarUrl = (getValue(meta, 'avatar_url', 'avatarUrl', 'picture') ?? null) as string | null;
  const imageUrl = (getValue(meta, 'image_url', 'imageUrl') ?? avatarUrl ?? null) as string | null;

  const status = toEnumValue(UserStatus, getValue(meta, 'status'), UserStatus.active);
  const role = toEnumValue(
    UserRole,
    getValue(meta, 'role') ?? getValue(appMeta, 'role'),
    UserRole.customer
  );
  const activityStatus = toEnumValue(
    UserActivityStatus,
    getValue(meta, 'activity_status', 'activityStatus'),
    UserActivityStatus.available
  );

  const providers = normalizeProviders(
    getValue(appMeta, 'providers') ?? getValue(meta, 'providers')
  );
  const lastProviderValue =
    getValue(appMeta, 'provider', 'last_provider', 'lastProvider') ??
    getValue(meta, 'provider', 'last_provider', 'lastProvider');
  const lastProvider = isAuthProvider(lastProviderValue) ? lastProviderValue : null;

  const createdAt =
    toDate(getValue(meta, 'created_at', 'createdAt')) ?? toDate(user.created_at) ?? new Date();
  const updatedAt =
    toDate(getValue(meta, 'updated_at', 'updatedAt')) ?? toDate(user.updated_at) ?? createdAt;

  const legalAcceptedAt = toDate(getValue(meta, 'legal_accepted_at', 'legalAcceptedAt'));
  const dateOfBirth = toDate(getValue(meta, 'date_of_birth', 'dateOfBirth'));

  const emailVerifiedAt = toDate(
    getValue(meta, 'email_verified_at', 'emailVerifiedAt') ?? user.email_confirmed_at
  );
  const phoneVerifiedAt = toDate(
    getValue(meta, 'phone_verified_at', 'phoneVerifiedAt') ?? user.phone_confirmed_at
  );
  const lastSignInAt = toDate(
    getValue(meta, 'last_sign_in_at', 'lastSignInAt') ?? user.last_sign_in_at
  );
  const lastActivityAt = toDate(getValue(meta, 'last_activity_at', 'lastActivityAt'));
  const lastSeenAt = toDate(getValue(meta, 'last_seen_at', 'lastSeenAt'));

  const totalSpentValue = getValue(meta, 'total_spent', 'totalSpent');

  return {
    id: String(getValue(appMeta, 'sub')),
    username: (getValue(meta, 'username', 'preferred_username') ?? null) as string | null,
    email,
    emailNormalized,
    firstName,
    lastName,
    fullName,
    phoneCode,
    phoneNumber,
    avatarUrl,
    emailVerifiedAt,
    phoneVerifiedAt,

    status,
    role,
    activityStatus,
    isOnline: toBoolean(getValue(meta, 'is_online', 'isOnline'), false),
    lastActivityAt,
    lastSeenAt,

    dateOfBirth,
    gender: (getValue(meta, 'gender') ?? null) as string | null,

    loyaltyPoints: toNumber(getValue(meta, 'loyalty_points', 'loyaltyPoints'), 0),
    totalOrders: toNumber(getValue(meta, 'total_orders', 'totalOrders'), 0),
    totalSpent: String(totalSpentValue ?? '0'),
    lastSignInAt,

    supabaseUserId: user.id,
    providers,
    lastProvider,

    twoFactorEnabled: toBoolean(getValue(meta, 'two_factor_enabled', 'twoFactorEnabled'), false),
    totpEnabled: toBoolean(getValue(meta, 'totp_enabled', 'totpEnabled'), false),
    backupCodeEnabled: toBoolean(getValue(meta, 'backup_code_enabled', 'backupCodeEnabled'), false),
    banned: toBoolean(getValue(meta, 'banned'), false),
    locked: toBoolean(getValue(meta, 'locked'), false),
    lockoutExpiresInSeconds: toOptionalNumber(
      getValue(meta, 'lockout_expires_in_seconds', 'lockoutExpiresInSeconds')
    ),
    deleteSelfEnabled: toBoolean(getValue(meta, 'delete_self_enabled', 'deleteSelfEnabled'), true),
    createOrganizationEnabled: toBoolean(
      getValue(meta, 'create_organization_enabled', 'createOrganizationEnabled'),
      false
    ),
    createOrganizationsLimit: toOptionalNumber(
      getValue(meta, 'create_organizations_limit', 'createOrganizationsLimit')
    ),
    legalAcceptedAt,

    publicMetadata: getValue(meta, 'public_metadata', 'publicMetadata') ?? {},
    privateMetadata: getValue(meta, 'private_metadata', 'privateMetadata') ?? {},
    unsafeMetadata: getValue(meta, 'unsafe_metadata', 'unsafeMetadata') ?? {},
    emailAddresses: toArray(getValue(meta, 'email_addresses', 'emailAddresses')),
    phoneNumbers: toArray(getValue(meta, 'phone_numbers', 'phoneNumbers')),
    web3Wallets: getValue(meta, 'web3_wallets', 'web3Wallets') ?? [],
    externalAccounts: getValue(meta, 'external_accounts', 'externalAccounts') ?? [],
    enterpriseAccounts: getValue(meta, 'enterprise_accounts', 'enterpriseAccounts') ?? [],
    passkeys: getValue(meta, 'passkeys') ?? [],

    hasImage: toBoolean(getValue(meta, 'has_image', 'hasImage'), Boolean(imageUrl)),
    imageUrl,
    passwordEnabled: toBoolean(
      getValue(meta, 'password_enabled', 'passwordEnabled') ??
        getValue(appMeta, 'password_enabled', 'passwordEnabled'),
      false
    ),
    twoFactorSecret: (getValue(meta, 'two_factor_secret', 'twoFactorSecret') ?? null) as
      | string
      | null,
    backupCodes: getValue(meta, 'backup_codes', 'backupCodes') ?? [],

    createdAt,
    updatedAt,
  };
}

type OrderItemRecord = Partial<OrderItem> & {
  menuItem?: { name?: string | null } | null;
  itemName?: string | null;
  name?: string | null;
  price?: number | string | null;
  subtotal?: number | string | null;
  total?: number | string | null;
  unitPrice?: number | string | null;
  totalPrice?: number | string | null;
  quantity?: number | string | null;
};

type DeliveryRecord = Partial<Delivery> & {
  deliveryStaff?: DeliveryStaff | null;
  staff?: User | null;
};

type OrderRecord = Partial<Order> & {
  items?: OrderItemRecord[] | null;
  orderItems?: OrderItemRecord[] | null;
  payments?: Payment[] | null;
  payment?: Payment | null;
  address?: Address | null;
  customer?: User | null;
  delivery?: DeliveryRecord | null;
  restaurant?: { name?: string | null } | null;
  orderId?: string | null;
  orderCode?: string | null;
  order_id?: string | null;
  order_code?: string | null;
};

type ReservationRecord = Partial<Reservation> & Record<string, unknown>;
type PurchaseOrderRecord = Partial<PurchaseOrder> & Record<string, unknown>;

export const coerceNumber = (value: unknown, fallback = 0): number => toNumber(value, fallback);

export const toStringValue = (value: unknown): string => toStringOrEmpty(value);

const EARTH_RADIUS_METERS = 6371000;
const toRadians = (value: number) => (value * Math.PI) / 180;

export const toDecimalString = (value?: number | null) => {
  if (value == null || Number.isNaN(value)) return null;
  return value.toString();
};

export const parseCapturedAt = (value?: string | Date | null) => {
  return toDate(value) ?? new Date();
};

export const getDistanceMeters = (
  from: { latitude: number; longitude: number },
  to: { latitude: number; longitude: number }
) => {
  const dLat = toRadians(to.latitude - from.latitude);
  const dLon = toRadians(to.longitude - from.longitude);
  const lat1 = toRadians(from.latitude);
  const lat2 = toRadians(to.latitude);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.sin(dLon / 2) * Math.sin(dLon / 2) * Math.cos(lat1) * Math.cos(lat2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_METERS * c;
};

export const isPermissionError = (error: unknown) => {
  if (!error || typeof error !== 'object') return false;
  const status = (error as { status?: number }).status;
  if (status === 401 || status === 403) return true;
  const data = (error as { data?: any }).data;
  const message =
    typeof data?.message === 'string'
      ? data.message
      : typeof data?.error === 'string'
        ? data.error
        : '';
  return message.toLowerCase().includes('permission');
};

export const toNumberValue = (value?: string | number | null): number | null => {
  if (value === null || value === undefined) return null;
  return toOptionalNumber(value);
};

export const normalizeRole = (role?: UserRole | string | null) =>
  String(role ?? '').trim().toLowerCase();

export const isDeliveryRole = (role?: UserRole | string | null) =>
  normalizeRole(role) === UserRole.delivery;

export const isCustomerRole = (role?: UserRole | string | null) =>
  normalizeRole(role) === UserRole.customer;

export const resolveParticipantRole = (
  participantRole?: UserRole | string | null,
  fallbackRole?: UserRole | string | null
) => {
  if (isDeliveryRole(participantRole)) return UserRole.delivery;
  if (isCustomerRole(participantRole)) return UserRole.customer;
  if (isDeliveryRole(fallbackRole)) return UserRole.customer;
  if (isCustomerRole(fallbackRole)) return UserRole.delivery;
  return UserRole.customer;
};

export const getRecordValue = (record: Record<string, unknown>, ...keys: string[]) => {
  for (const key of keys) {
    if (record[key] !== undefined && record[key] !== null) {
      return record[key];
    }
  }
  return null;
};

export const getArrayData = <T>(data: unknown): T[] => {
  if (Array.isArray(data)) return data as T[];
  if (data && typeof data === 'object') {
    const record = data as Record<string, unknown>;
    const list = record.data ?? record.items;
    if (Array.isArray(list)) return list as T[];
  }
  return [];
};

export const toTimestamp = (value: unknown) => {
  const date = toDate(value);
  return date ? date.getTime() : 0;
};

export const isCheckedInReservation = (status?: unknown) =>
  normalizeReservationStatus(status) === ReservationStatus.seated;

export const getOrderStatusValue = (order: Record<string, unknown> | Partial<Order>) =>
  getRecordValue(order as Record<string, unknown>, 'status', 'order_status');

export const getOrderTypeValue = (order: Record<string, unknown> | Partial<Order>) =>
  getRecordValue(order as Record<string, unknown>, 'orderType', 'order_type');

export const getPaymentStatusValue = (order: Record<string, unknown> | Partial<Order>) =>
  getRecordValue(order as Record<string, unknown>, 'paymentStatus', 'payment_status');

export const getOrderDate = (order: Record<string, unknown> | Partial<Order>) =>
  getRecordValue(order as Record<string, unknown>, 'createdAt', 'orderDate', 'created_at');

export const getOrderTotal = (order: Record<string, unknown> | Partial<Order>) =>
  coerceNumber(
    getRecordValue(
      order as Record<string, unknown>,
      'finalAmount',
      'totalAmount',
      'total',
      'total_amount'
    )
  );

export const getOrderId = (order: Record<string, unknown> | Partial<Order> | null) => {
  if (!order) return '';
  const value = getRecordValue(
    order as Record<string, unknown>,
    'id',
    'orderId',
    'order_id',
    'orderCode',
    'order_code'
  );
  return toStringValue(value);
};

export const getOrderCode = (order: Record<string, unknown> | Partial<Order> | null) => {
  if (!order) return '';
  const value = getRecordValue(order as Record<string, unknown>, 'orderCode', 'order_code');
  return toStringValue(value);
};

export const getOrderItems = (order: OrderRecord | null) => {
  if (!order) return [];
  const items = order.items ?? order.orderItems ?? [];
  return Array.isArray(items) ? items : [];
};

export const getOrderItemName = (item: OrderItemRecord) =>
  item?.menuItem?.name ?? item?.itemName ?? item?.name ?? 'M\u00f3n \u0103n';

export const getOrderItemQuantity = (item: OrderItemRecord) =>
  Math.max(1, coerceNumber(item?.quantity ?? 1));

export const getOrderItemUnitPrice = (item: OrderItemRecord) =>
  coerceNumber(item?.unitPrice ?? item?.price ?? 0);

export const getOrderItemTotal = (item: OrderItemRecord) => {
  const totalValue = item?.totalPrice ?? item?.subtotal ?? item?.total;
  if (totalValue !== undefined && totalValue !== null) {
    return coerceNumber(totalValue);
  }
  return getOrderItemUnitPrice(item) * getOrderItemQuantity(item);
};

export const getOrderItemCount = (order: OrderRecord | Record<string, unknown>) => {
  const items = (order as OrderRecord).items ?? (order as OrderRecord).orderItems;
  if (Array.isArray(items)) {
    return items.reduce((sum, item) => sum + getOrderItemQuantity(item), 0);
  }
  return coerceNumber(
    getRecordValue(order as Record<string, unknown>, 'itemCount', 'itemsCount', 'item_count')
  );
};

export const getPrimaryPayment = (order: OrderRecord | null) => {
  if (!order || !Array.isArray(order.payments)) return null;
  const payments = [...order.payments];
  payments.sort((a, b) => {
    const aTime = toTimestamp(a?.processedAt ?? a?.createdAt);
    const bTime = toTimestamp(b?.processedAt ?? b?.createdAt);
    return bTime - aTime;
  });
  return payments[0] ?? null;
};

export const formatAddress = (address?: Address | null) => {
  if (!address) return null;
  const parts = [
    address.streetAddress,
    address.ward,
    address.district,
    address.city,
    // address.country,
  ].filter(Boolean);
  return parts.join(', ');
};

export const getCustomerName = (order: OrderRecord | null, address?: Address | null) => {
  const customer = order?.customer;
  if (customer?.fullName) return customer.fullName;
  const name = [customer?.firstName, customer?.lastName].filter(Boolean).join(' ');
  return name || address?.recipientName || null;
};

export const getCustomerPhone = (order: OrderRecord | null, address?: Address | null) => {
  const customer = order?.customer;
  if (customer?.phoneNumber) return customer.phoneNumber;
  return address?.recipientPhone ?? null;
};

export const getDeliveryStaff = (delivery?: DeliveryRecord | null) => {
  if (!delivery) return null;
  const staffFromDelivery = delivery.staff ?? null;
  const staffFromMeta =
    (delivery.deliveryStaff as DeliveryStaff & { user?: User | null })?.user ?? null;
  return staffFromDelivery ?? staffFromMeta ?? null;
};

export const getDeliveryStaffName = (delivery?: DeliveryRecord | null) => {
  const staff = getDeliveryStaff(delivery);
  if (staff?.fullName) return staff.fullName;
  const name = [staff?.firstName, staff?.lastName].filter(Boolean).join(' ');
  return name || null;
};

export const getDeliveryStaffPhone = (delivery?: DeliveryRecord | null) => {
  const staff = getDeliveryStaff(delivery);
  return staff?.phoneNumber ?? null;
};

export const getReservationId = (reservation: ReservationRecord) => {
  const value = reservation?.id ?? reservation?.reservationId ?? reservation?.reservation_id;
  return toStringValue(value);
};

export const getReservationStatusValue = (reservation: ReservationRecord) =>
  getRecordValue(reservation, 'status', 'reservation_status');

export const getReservationDate = (reservation: ReservationRecord) =>
  getRecordValue(reservation, 'reservationDate', 'reservation_date', 'createdAt', 'created_at');

export const getReservationPartySize = (reservation: ReservationRecord) =>
  coerceNumber(
    getRecordValue(reservation, 'partySize', 'party_size', 'numberOfGuests', 'number_of_guests')
  );

export const getReservationTableNumber = (reservation: ReservationRecord) => {
  const table = reservation?.table ?? reservation?.tables;
  if (table && typeof table === 'object') {
    return getRecordValue(table as Record<string, unknown>, 'tableNumber', 'table_number');
  }
  return null;
};

export const getPurchaseOrderStatusValue = (order: PurchaseOrderRecord) =>
  getRecordValue(order, 'status', 'purchase_status');

export const getPurchaseOrderDate = (order: PurchaseOrderRecord) =>
  getRecordValue(order, 'orderDate', 'order_date', 'createdAt');

export const getPurchaseOrderTotal = (order: PurchaseOrderRecord) =>
  coerceNumber(getRecordValue(order, 'totalAmount', 'total_amount', 'total'));

export const getPurchaseOrderItemsCount = (order: PurchaseOrderRecord) => {
  const count = (order?._count as Record<string, unknown> | undefined)?.items;
  if (count !== undefined && count !== null) return coerceNumber(count);
  const items = order?.items;
  if (Array.isArray(items)) return items.length;
  return 0;
};

export type HomePromotion = {
  id: string;
  title: string;
  subtitle: string;
  color: string;
};

export type HomeQuickActionKey = 'reservation' | 'menu' | 'promotions' | 'orders';

export type HomeQuickAction = {
  key: HomeQuickActionKey;
  label: string;
  route: string;
  color: string;
};

export type ProfileQuickActionKey =
  | 'favorites'
  | 'promotions'
  | 'payment'
  | 'address'
  | 'receipt'
  | 'notifications'
  | 'reservations'
  | 'settings';

export type ProfileQuickAction = {
  key: ProfileQuickActionKey;
  label: string;
  route?: string;
};

export type ProfileMenuKey =
  | 'accountSettings'
  | 'notifications'
  | 'paymentHistory'
  | 'supportAbout'
  | 'supportChat';

export type ProfileMenuItem = {
  key: ProfileMenuKey;
  label: string;
  subtitle?: string;
  route?: string;
};

export type ProfileStats = {
  totalBookings: number;
  favoriteRestaurants: number;
  totalSpent: number;
  loyaltyPoints: number;
};

export type ProfileBooking = {
  id: string;
  restaurantName: string;
  date: string;
  time: string;
  guests: number;
  status: ReservationStatus;
  total: number;
  rating: number | null;
  totalLabel: string;
};

export const getHomePromotions = (): HomePromotion[] => [
  {
    id: 'promo-1',
    title: 'Giảm 50% - Món mới',
    subtitle: 'Áp dụng cho tất cả nhà hàng',
    color: 'bg-red-500',
  },
  {
    id: 'promo-2',
    title: 'Miễn phí ship',
    subtitle: 'Đơn từ 200k',
    color: 'bg-blue-500',
  },
];

export const getHomeQuickActions = (): HomeQuickAction[] => [
  {
    key: 'reservation',
    label: 'Đặt bàn',
    route: '/(customer)/reservation/new',
    color: 'bg-blue-100',
  },
  {
    key: 'menu',
    label: 'Gọi món',
    route: '/(shared)/menu',
    color: 'bg-green-100',
  },
  {
    key: 'promotions',
    label: 'Ưu đãi',
    route: '/(shared)/notifications',
    color: 'bg-yellow-100',
  },
  {
    key: 'orders',
    label: 'Lịch sử',
    route: '/(main)/order',
    color: 'bg-purple-100',
  },
];

export const getProfileQuickActions = (): ProfileQuickAction[] => [
  { key: 'favorites', label: 'Yêu thích', route: '/(shared)/menu' },
  { key: 'promotions', label: 'Ưu đãi', route: '/(shared)/notifications' },
  { key: 'payment', label: 'Thanh toán', route: '/(main)/order' },
  { key: 'address', label: 'Địa chỉ', route: '/(settings)/address-setting' },
  { key: 'receipt', label: 'Hóa đơn', route: '/(main)/order' },
  { key: 'notifications', label: 'Thông báo', route: '/(shared)/notifications' },
  { key: 'reservations', label: 'Đặt bàn', route: '/(main)/reservation' },
  { key: 'settings', label: 'Cài đặt', route: '/(settings)/general-setting' },
];

export const getProfileMenuSections = () => ({
  account: [
    {
      key: 'accountSettings',
      label: 'Cài đặt tài khoản',
      subtitle: 'Thông tin cá nhân, bảo mật',
      route: '/(settings)/general-setting',
    },
    {
      key: 'notifications',
      label: 'Thông báo',
      subtitle: 'Quản lý cài đặt thông báo',
      route: '/(shared)/notifications',
    },
    {
      key: 'paymentHistory',
      label: 'Lịch sử thanh toán',
      subtitle: 'Xem chi tiết hóa đơn',
      route: '/(main)/order',
    },
  ] as ProfileMenuItem[],
  support: [
    {
      key: 'supportAbout',
      label: 'Giới thiệu',
      subtitle: 'FAQ & Hướng dẫn sử dụng',
    },
    {
      key: 'supportChat',
      label: 'Liên hệ hỗ trợ',
      subtitle: 'Chat trực tiếp với đội ngũ hỗ trợ',
      route: '/(main)/message',
    },
  ] as ProfileMenuItem[],
});

export const getProfileStats = (): ProfileStats => ({
  totalBookings: 24,
  favoriteRestaurants: 8,
  totalSpent: 12500000,
  loyaltyPoints: 1250,
});

export const getProfileRecentBookings = (): ProfileBooking[] => {
  const bookings = [
    {
      id: '1',
      restaurantName: 'Nhà Hàng Hương Việt',
      date: '2024-03-20',
      time: '19:00',
      guests: 4,
      status: ReservationStatus.completed,
      total: 850000,
      rating: 5,
    },
    {
      id: '2',
      restaurantName: 'Sushi Tokyo',
      date: '2024-03-18',
      time: '18:30',
      guests: 2,
      status: ReservationStatus.completed,
      total: 650000,
      rating: 4,
    },
    {
      id: '3',
      restaurantName: 'BBQ Garden',
      date: '2024-03-15',
      time: '20:00',
      guests: 6,
      status: ReservationStatus.cancelled,
      total: 0,
      rating: null,
    },
  ] as Omit<ProfileBooking, 'totalLabel'>[];

  return bookings.map((booking) => ({
    ...booking,
    totalLabel: formatCurrency({ value: booking.total }),
  }));
};

export const hasCompletedPayment = (order: OrderRecord) => {
  const paymentStatus = normalizePaymentStatus(
    getPaymentStatusValue(order as Record<string, unknown>)
  );
  if (paymentStatus === PaymentStatus.completed) return true;
  if (order?.payment && normalizePaymentStatus(order.payment.status) === PaymentStatus.completed) {
    return true;
  }
  if (Array.isArray(order?.payments)) {
    return order.payments.some(
      (payment) => normalizePaymentStatus(payment?.status) === PaymentStatus.completed
    );
  }
  return false;
};
