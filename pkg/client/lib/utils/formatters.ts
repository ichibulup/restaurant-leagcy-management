import type { User as SupabaseUser } from '@supabase/supabase-js'
import { appGlobal } from "@/lib/constants"
import {
  AuthProvider,
  CartItem,
  DecimalString,
  UserActivityStatus,
  UserRole,
  UserStatus,
  OrganizationShortly,
  RestaurantShortly,
  Reservation,
  ReservationStatus,
  User
} from '@/lib/interfaces'
import { useMemo } from "react";
import type { ConversationWithRelations, UserLite } from "@/components/element/message";
import { Button } from "@/components/ui/button";
import { MoreVertical, Search } from "lucide-react";
import { Input } from "@/components/ui/input";

export interface FormatCurrencyProps {
  value: number | string
  currency?: string
  locales?: string
  notation?: "standard" | "scientific" | "engineering" | "compact" | undefined
}

export interface FormatDateTimeProps {
  date: Date | string | undefined
  locales?: string
}

export interface FormatNumberProps {
  value: number | string
  locales?: string
}

export function formatCurrency({
  value,
  currency = appGlobal.currency,
  locales = appGlobal.locales,
  notation = "standard",
}: FormatCurrencyProps) {
  const numeric = typeof value === 'string' ? parseFloat(value) : value
  const normalized = Number.isFinite(numeric) ? numeric : 0
  return new Intl.NumberFormat(locales, {
    style: 'currency',
    currency,
    notation
  }).format(normalized)
  // }).format(numeric || 0)

  // return new Intl.NumberFormat(locales, {
  //   style: "currency",
  //   currency,
  // }).format(value)
}

export function formatDateTime({
  date,
  locales = appGlobal.locales
}: FormatDateTimeProps) {
  const object = typeof date === 'string' ? new Date(date) : date
  return new Intl.DateTimeFormat(locales, {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "numeric",
    // second: "numeric",
  }).format(object)

  // return new Intl.DateTimeFormat("vi-VN", {
  //   year: "numeric",
  //   month: "long",
  //   day: "numeric",
  // }).format(date)
}

export const formatDate = ({
  date,
  locales = appGlobal.locales
}: FormatDateTimeProps) => {
  const object = typeof date === 'string' ? new Date(date) : date
  return new Intl.DateTimeFormat(locales, {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(object)
}

export const formatTime = ({
  date,
  locales = appGlobal.locales
}: FormatDateTimeProps) => {
  const object = typeof date === 'string' ? new Date(date) : date
  return new Intl.DateTimeFormat(locales, {
    hour: '2-digit',
    minute: '2-digit',
  }).format(object)
}

export const formatNumber = ({
  value,
  locales = appGlobal.locales
}: FormatNumberProps) => {
  const numeric = typeof value === 'string' ? Number(value) : value
  return new Intl.NumberFormat(locales).format(Number.isFinite(numeric) ? numeric : 0)
}

const parseDateValue = (value: Date | string | null | undefined) => {
  if (!value) return null
  const date = value instanceof Date ? value : new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

export const formatRelativeTime = (value?: Date | string | null) => {
  const date = parseDateValue(value)
  if (!date) return ""
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  const hours = Math.floor(diff / (1000 * 60 * 60))
  const minutes = Math.floor(diff / (1000 * 60))

  if (minutes < 1) return "Vừa xong"
  if (minutes < 60) return `${minutes} phút trước`
  if (hours < 24) return `${hours} giờ trước`
  return date.toLocaleDateString("vi-VN")
}

export const formatMessageTime = (
  value?: Date | string | null,
  options?: { locales?: string; hour12?: boolean }
) => {
  const date = parseDateValue(value)
  if (!date) return ""
  const locales = options?.locales ?? "vi-VN"
  return date.toLocaleTimeString(locales, {
    hour: "2-digit",
    minute: "2-digit",
    hour12: options?.hour12,
  })
}

export const formatBytes = (
  bytes: number,
  decimals = 2,
  size?: 'bytes' | 'KB' | 'MB' | 'GB' | 'TB' | 'PB' | 'EB' | 'ZB' | 'YB'
) => {
  const k = 1000
  const dm = decimals < 0 ? 0 : decimals
  const sizes = ['bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB']

  if (bytes === 0 || bytes === undefined) return size !== undefined ? `0 ${size}` : '0 bytes'
  const i = size !== undefined ? sizes.indexOf(size) : Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i]
}

export const formatFileSize = (bytes: number): string => {
  if (!bytes || Number.isNaN(bytes) || bytes < 0) return '0 Bytes'
  if (bytes === 0) return '0 Bytes'

  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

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

export function formatSupabaseUser({
  user
}: {
  user: any
}) {
  const formatUser = {

  }

  return formatUser
}

type SupabaseMeta = Record<string, any>

const hasOwn = (obj: SupabaseMeta, key: string) =>
  Object.prototype.hasOwnProperty.call(obj, key)

const getValue = (obj: SupabaseMeta, ...keys: string[]) => {
  for (const key of keys) {
    if (hasOwn(obj, key)) {
      return obj[key]
    }
  }
  return undefined
}

const toDate = (value: unknown): Date | null => {
  if (!value) return null
  const date = value instanceof Date ? value : new Date(value as string)
  return Number.isNaN(date.getTime()) ? null : date
}

const toNumber = (value: unknown, fallback = 0): number => {
  if (value === null || value === undefined) return fallback
  const num = typeof value === 'number' ? value : Number(value)
  return Number.isFinite(num) ? num : fallback
}

const normalizeKey = (value: unknown) =>
  String(value ?? '')
    .trim()
    .replace(/[_\s-]/g, '')
    .toLowerCase()

export const coerceNumber = (value: unknown, fallback = 0): number =>
  toNumber(value, fallback)

export const getOrderItemName = (item: Record<string, any>) =>
  item?.menuItem?.name ?? item?.itemName ?? item?.name ?? 'Món ăn'

export const getOrderItemQuantity = (item: Record<string, any>) =>
  Math.max(1, Math.floor(coerceNumber(item?.quantity ?? 1)))

export const getOrderItemUnitPrice = (item: Record<string, any>) =>
  coerceNumber(item?.unitPrice ?? item?.price ?? 0)

export const getOrderItemTotal = (item: Record<string, any>) => {
  const totalValue = item?.totalPrice ?? item?.subtotal ?? item?.total
  if (totalValue !== undefined && totalValue !== null) {
    return coerceNumber(totalValue)
  }
  return getOrderItemUnitPrice(item) * getOrderItemQuantity(item)
}

export const getCartItemTotal = (item: CartItem) => {
  const totalValue = item.totalPrice ?? coerceNumber(item.unitPrice) * item.quantity
  return coerceNumber(totalValue)
}

export const isCheckedInReservation = (status?: unknown) => {
  if (status === ReservationStatus.seated) return true
  const key = normalizeKey(status)
  return key === 'seated' || key === 'checkedin'
}

export const getReservationRestaurantName = (reservation: Reservation | null) => {
  if (!reservation) return 'Chưa xác định'
  const record = reservation as Record<string, any>
  return (
    record?.restaurant?.name ??
    record?.restaurantName ??
    record?.restaurant?.displayName ??
    'Chưa xác định'
  )
}

export const getReservationTableLabel = (reservation: Reservation | null) => {
  if (!reservation) return 'Chưa xác định'
  const record = reservation as Record<string, any>
  return (
    record?.table?.tableNumber ??
    record?.tableNumber ??
    record?.table?.name ??
    'Chưa xác định'
  )
}

export const getUserDisplayName = (profile?: UserLite | null) => {
  if (!profile) return "Người dùng"
  const fullName =
    profile.fullName ||
    [profile.firstName, profile.lastName].filter(Boolean).join(" ").trim() ||
    profile.email ||
    "Người dùng"
  return fullName
}

export const getParticipant = (conversation: ConversationWithRelations, currentUserId: string) => {
  const isCustomer = conversation.customerId === currentUserId

  if (isCustomer) {
    if (conversation.staff) {
      return {
        name: getUserDisplayName(conversation.staff),
        avatarUrl: conversation.staff.avatarUrl ?? null,
        isOnline: conversation.staff.isOnline,
      }
    }
    if (conversation.restaurant) {
      return {
        name: conversation.restaurant.name || "Nhà hàng",
        avatarUrl: conversation.restaurant.logoUrl ?? null,
        isOnline: true,
      }
    }
  } else {
    if (conversation.customer) {
      return {
        name: getUserDisplayName(conversation.customer),
        avatarUrl: conversation.customer.avatarUrl ?? null,
        isOnline: conversation.customer.isOnline,
      }
    }
    if (conversation.staff) {
      return {
        name: getUserDisplayName(conversation.staff),
        avatarUrl: conversation.staff.avatarUrl ?? null,
        isOnline: conversation.staff.isOnline,
      }
    }
  }

  return {
    name: conversation.title || "Cuộc trò chuyện",
    avatarUrl: null,
    isOnline: false,
  }
}

export const VIETNAM_PHONE_REGEX =
  /^(\+84|84|0)(3[2-9]|5[689]|7[06-9]|8[1-9]|9[0-46-9])[0-9]{7}$/

export const cleanVietnamesePhone = (phone: string): string =>
  phone.replace(/\D/g, '').replace(/^84/, '0')

export const validateVietnamesePhone = (phone: string): boolean =>
  VIETNAM_PHONE_REGEX.test(cleanVietnamesePhone(phone))

export const formatVietnamesePhone = (phone: string): string => {
  const cleaned = cleanVietnamesePhone(phone)
  if (cleaned.length === 10) {
    return `${cleaned.slice(0, 4)} ${cleaned.slice(4, 7)} ${cleaned.slice(7)}`
  }
  return cleaned
}

export const toDecimalString = (
  value: unknown,
  fallback: DecimalString = '0'
): DecimalString => {
  if (typeof value === 'string') return value
  if (typeof value === 'number' && Number.isFinite(value)) return String(value)
  return fallback
}

export const buildCartItemId = (cartId: string, itemKey: string) => `${cartId}:${itemKey}`

export const isValidImageUrl = (value: unknown) =>
  typeof value === 'string' && /^https?:\/\//i.test(value)

export const normalizeCartItem = (item: any, fallbackCartId: string): CartItem | null => {
  if (!item || (!item.menuItemId && !item.retailProductId)) {
    return null
  }

  const menuItemId = typeof item.menuItemId === 'string' ? item.menuItemId : null
  const retailProductId =
    typeof item.retailProductId === 'string' ? item.retailProductId : null
  const quantity = Math.max(1, Math.floor(coerceNumber(item.quantity)))
  const unitPrice = toDecimalString(item.unitPrice)
  const totalPrice = toDecimalString(
    item.totalPrice ?? coerceNumber(item.unitPrice) * quantity
  )
  const cartId = typeof item.cartId === 'string' ? item.cartId : fallbackCartId
  const itemKey = menuItemId ?? retailProductId ?? String(quantity)

  const itemName =
    typeof item.itemName === 'string'
      ? item.itemName
      : typeof item.menuItem?.name === 'string'
        ? item.menuItem.name
        : typeof item.retailProduct?.name === 'string'
          ? item.retailProduct.name
          : null

  const itemImage =
    typeof item.itemImage === 'string'
      ? item.itemImage
      : typeof item.menuItem?.imageUrl === 'string'
        ? item.menuItem.imageUrl
        : Array.isArray(item.retailProduct?.imageUrls)
          ? item.retailProduct.imageUrls[0] ?? null
          : null

  return {
    id: typeof item.id === 'string' ? item.id : buildCartItemId(cartId, itemKey),
    cartId,
    menuItemId,
    retailProductId,
    quantity,
    unitPrice,
    totalPrice,
    notes: typeof item.notes === 'string' ? item.notes : null,
    itemName,
    itemImage,
    specialInstructions:
      typeof item.specialInstructions === 'string' ? item.specialInstructions : null,
    isGift: Boolean(item.isGift),
    giftMessage: typeof item.giftMessage === 'string' ? item.giftMessage : null,
  } satisfies CartItem
}

export const normalizeCartItems = (
  value: unknown,
  fallbackCartId: string
): CartItem[] => {
  if (!Array.isArray(value)) return []

  return value
    .map((item) => normalizeCartItem(item, fallbackCartId))
    .filter((item): item is CartItem => Boolean(item))
}

export const buildCartItemSignature = (item: CartItem) =>
  [
    item.id,
    item.menuItemId ?? '',
    item.retailProductId ?? '',
    item.quantity,
    item.unitPrice ?? '',
    item.totalPrice ?? '',
    item.itemName ?? '',
    item.itemImage ?? '',
    item.notes ?? '',
    item.specialInstructions ?? '',
    item.isGift ? '1' : '0',
    item.giftMessage ?? '',
  ].join('|')

export const areCartItemsEqual = (prev: CartItem[], next: CartItem[]) => {
  if (prev === next) return true
  if (prev.length !== next.length) return false
  const prevMap = new Map(prev.map((item) => [item.id, buildCartItemSignature(item)]))
  for (const item of next) {
    const signature = prevMap.get(item.id)
    if (!signature || signature !== buildCartItemSignature(item)) return false
  }
  return true
}

const toOptionalNumber = (value: unknown): number | null => {
  if (value === null || value === undefined) return null
  const num = typeof value === 'number' ? value : Number(value)
  return Number.isFinite(num) ? num : null
}

const toBoolean = (value: unknown, fallback = false): boolean => {
  if (typeof value === 'boolean') return value
  if (typeof value === 'string') {
    if (value.toLowerCase() === 'true') return true
    if (value.toLowerCase() === 'false') return false
  }
  if (typeof value === 'number') return value !== 0
  if (value === null || value === undefined) return fallback
  return Boolean(value)
}

const toEnumValue = <T extends Record<string, string>>(
  enumObj: T,
  value: unknown,
  fallback: T[keyof T]
): T[keyof T] => {
  if (typeof value === 'string' && Object.values(enumObj).includes(value as T[keyof T])) {
    return value as T[keyof T]
  }
  return fallback
}

const isAuthProvider = (value: unknown): value is AuthProvider =>
  typeof value === 'string' && Object.values(AuthProvider).includes(value as AuthProvider)

const normalizeProviders = (value: unknown): AuthProvider[] => {
  if (Array.isArray(value)) {
    return value.filter(isAuthProvider)
  }
  if (isAuthProvider(value)) {
    return [value]
  }
  return []
}

const toArray = (value: unknown): any[] => (Array.isArray(value) ? value : [])

const getMetaObject = (value: unknown): SupabaseMeta | null => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  return value as SupabaseMeta
}

const toStringOrEmpty = (value: unknown): string => {
  if (value === null || value === undefined) return ''
  return String(value)
}

const toOptionalString = (value: unknown): string | undefined => {
  if (typeof value === 'string') return value
  return undefined
}

const toNonEmptyString = (value: unknown): string | null => {
  const str = toOptionalString(value)
  if (!str) return null
  const trimmed = str.trim()
  return trimmed ? trimmed : null
}

const getIdFromObject = (value: unknown): string | null => {
  const obj = getMetaObject(value)
  if (!obj) return null
  return toNonEmptyString(obj.id)
}

export const getMetadataId = (
  appMeta: Record<string, any>,
  snakeKey: string,
  camelKey: string,
  objectKey: string
) => {
  const direct = toNonEmptyString(appMeta[snakeKey] ?? appMeta[camelKey])
  if (direct) return direct
  return getIdFromObject(appMeta[objectKey])
}

export const unwrapApiData = <T>(data: unknown): T | null => {
  if (!data) return null
  const payload = (data as { data?: T }).data
  return (payload ?? data) as T
}

export const normalizeOrganizationShortly = (value: unknown): OrganizationShortly | null => {
  const obj = getMetaObject(value)
  if (!obj) return null

  const id = toNonEmptyString(obj.id)
  const name = toNonEmptyString(obj.name)
  if (!id || !name) return null

  return {
    id,
    name,
    code: toStringOrEmpty(obj.code),
    logoUrl: toOptionalString(obj.logo_url) ?? toOptionalString(obj.logoUrl),
    description: toOptionalString(obj.description),
  }
}

export const normalizeRestaurantShortly = (value: unknown): RestaurantShortly | null => {
  const obj = getMetaObject(value)
  if (!obj) return null

  const id = toNonEmptyString(obj.id)
  const name = toNonEmptyString(obj.name)
  if (!id || !name) return null

  return {
    id,
    name,
    code: toStringOrEmpty(obj.code),
    logoUrl: toOptionalString(obj.logo_url) ?? toOptionalString(obj.logoUrl),
    description: toOptionalString(obj.description),
  }
}

export function normalizeUserFromSupabase(user: SupabaseUser): User {
  const meta = (user.user_metadata ?? {}) as SupabaseMeta
  const appMeta = (user.app_metadata ?? {}) as SupabaseMeta

  const email = (user.email ?? getValue(meta, 'email') ?? '') as string
  const emailNormalized = String(
    getValue(meta, 'email_normalized', 'emailNormalized') ?? email ?? ''
  ).toLowerCase()

  const firstName = (getValue(meta, 'first_name', 'firstName') ?? null) as string | null
  const lastName = (getValue(meta, 'last_name', 'lastName') ?? null) as string | null
  const fullNameValue = getValue(meta, 'full_name', 'fullName', 'name')
  const fullName =
    fullNameValue !== undefined
      ? String(fullNameValue ?? '').trim() || null
      : [firstName, lastName].filter(Boolean).join(' ') || null

  const phoneNumber =
    (getValue(meta, 'phone_number', 'phoneNumber') ?? user.phone ?? null) as string | null
  const phoneCode = (getValue(meta, 'phone_code', 'phoneCode') ?? null) as string | null

  const avatarUrl = (getValue(meta, 'avatar_url', 'avatarUrl', 'picture') ?? null) as
    | string
    | null
  const imageUrl =
    (getValue(meta, 'image_url', 'imageUrl') ?? avatarUrl ?? null) as string | null

  const status = toEnumValue(UserStatus, getValue(meta, 'status'), UserStatus.active)
  const role = toEnumValue(
    UserRole,
    getValue(meta, 'role') ?? getValue(appMeta, 'role'),
    UserRole.customer
  )
  const activityStatus = toEnumValue(
    UserActivityStatus,
    getValue(meta, 'activity_status', 'activityStatus'),
    UserActivityStatus.available
  )

  const providers = normalizeProviders(getValue(appMeta, 'providers') ?? getValue(meta, 'providers'))
  const lastProviderValue =
    getValue(appMeta, 'provider', 'last_provider', 'lastProvider') ??
    getValue(meta, 'provider', 'last_provider', 'lastProvider')
  const lastProvider = isAuthProvider(lastProviderValue) ? lastProviderValue : null

  const createdAt =
    toDate(getValue(meta, 'created_at', 'createdAt')) ??
    toDate(user.created_at) ??
    new Date()
  const updatedAt =
    toDate(getValue(meta, 'updated_at', 'updatedAt')) ??
    toDate(user.updated_at) ??
    createdAt

  const legalAcceptedAt = toDate(getValue(meta, 'legal_accepted_at', 'legalAcceptedAt'))
  const dateOfBirth = toDate(getValue(meta, 'date_of_birth', 'dateOfBirth'))

  const emailVerifiedAt = toDate(
    getValue(meta, 'email_verified_at', 'emailVerifiedAt') ?? user.email_confirmed_at
  )
  const phoneVerifiedAt = toDate(
    getValue(meta, 'phone_verified_at', 'phoneVerifiedAt') ?? user.phone_confirmed_at
  )
  const lastSignInAt = toDate(
    getValue(meta, 'last_sign_in_at', 'lastSignInAt') ?? user.last_sign_in_at
  )
  const lastActivityAt = toDate(getValue(meta, 'last_activity_at', 'lastActivityAt'))
  const lastSeenAt = toDate(getValue(meta, 'last_seen_at', 'lastSeenAt'))

  const totalSpentValue = getValue(meta, 'total_spent', 'totalSpent')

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
  }
}

