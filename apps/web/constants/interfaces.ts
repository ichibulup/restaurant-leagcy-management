import React, { ComponentProps, ComponentType } from "react";
import { Sidebar } from "@/components/ui/sidebar";
import { User as SupabaseUser } from "@supabase/supabase-js"
import { LucideIcon } from "lucide-react";
import {
  Table as TanStackTable,
  Column,
  ColumnDef,
  ColumnFiltersState,
  SortingState,
  VisibilityState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  getFacetedRowModel,
  getFacetedUniqueValues,
} from "@tanstack/react-table"

// ============================================================================
// SIDEBAR INTERFACES
// ============================================================================

export interface NavMainItem {
  title: string;
  url: string;
  icon?: LucideIcon;
  isActive?: boolean;
  items?: { title: string; url: string }[];
}

export interface AppSidebarUser {
  name?: string | null;
  email?: string | null;
  avatar?: string | null;
}

export interface AppSidebarUserProps {
  user?: SupabaseUser | null;
  type?: "sidebar" | "navbar";
  size?: "icon" | "sm" | "md" | "lg";
  side?: "top" | "bottom" | "left" | "right";
  align?: "start" | "center" | "end";
}

export interface AppSidebarProps extends ComponentProps<typeof Sidebar> {
  sidebar: {
    role: string;
    navMain: NavMainItem[];
    projects: { name: string; url: string; icon: LucideIcon }[];
    // user: { name: string; email: string; avatar: string };
  };
  global: {
    name: string;
    description: string;
  };
  user?: SupabaseUser | null;
  // user: AppSidebarUser;
}

// ============================================================================
// DATATABLES INTERFACES
// ============================================================================

export interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[]
  data: TData[]
  search: {
    column: string
    placeholder: string
  }
  filter?: {
    column: string
    title?: string
    options: {
      label: string
      value: string | number | boolean
      icon?: ComponentType<{
        className?: string | undefined;
      }> | undefined
    }[]
  }[]
  max?: string
  onReload?: () => void
  onDownload?: () => void
  onCreate?: () => void
  onUpdate?: (category: CategoryDataColumn) => void
  onChange?: () => void
}

export interface DataTableColumnHeaderProps<TData, TValue>
  extends React.HTMLAttributes<HTMLDivElement> {
  column: Column<TData, TValue>
  title: string
}

export interface DataTableSortButtonProps<TData, TValue>
  extends React.HTMLAttributes<HTMLDivElement> {
  column: Column<TData, TValue>
  title: string
}

export interface DataTablePaginationProps<TData> {
  table: TanStackTable<TData>
}

export interface DataTableFacetedFilterProps<TData, TValue> {
  column?: Column<TData, TValue>
  title?: string
  options: {
    label: string
    value: string | number | boolean
    icon?: React.ComponentType<{ className?: string }>
  }[]
}

// ============================================================================
// SIDEBAR INTERFACES
// ============================================================================

export interface StatsBoxProps {
  title: string
  description: string
  icon: LucideIcon
  color?: string
  stats: string | number
}

export interface BadgeIconProps {
  color?: string
  icon: LucideIcon
}

///////////////////////////////////////////////////////////////////////////////

// =============================================================================
// DATABASE INTERFACES - 31 bảng từ Prisma Schema
// =============================================================================

// ENUMS
export type UserStatusEnum =
  | 'active' | 'inactive' | 'banned' | 'suspended' | 'pending_verification' | 'locked' | 'on_leave';

export type UserActivityStatusEnum =
  | 'available' | 'busy' | 'do_not_disturb' | 'away' | 'offline' | 'invisible';

export type UserRoleEnum =
  | 'customer' | 'staff' | 'manager' | 'admin' | 'super_admin' | 'deliver';

export type OrganizationRoleEnum = 'admin' | 'member' | 'guest';

export type RestaurantStatusEnum = 'active' | 'inactive' | 'maintenance' | 'closed';

export type TableStatusEnum = 'available' | 'occupied' | 'reserved' | 'maintenance' | 'out_of_order';

export type ReservationStatusEnum = 'pending' | 'confirmed' | 'seated' | 'completed' | 'cancelled' | 'no_show';

export type TableOrderStatusEnum = 'active' | 'completed' | 'cancelled';

export type OrderTypeEnum = 'dine_in' | 'takeaway' | 'delivery';

export type OrderStatusEnum = 'pending' | 'confirmed' | 'preparing' | 'ready' | 'served' | 'completed' | 'cancelled';

export type CookingStatusEnum = 'pending' | 'preparing' | 'cooking' | 'ready' | 'served' | 'cancelled';

export type PaymentMethodEnum = 'cash' | 'card' | 'bank_transfer' | 'momo' | 'zalopay' | 'viettelpay' | 'vnpay' | 'shopeepay' | 'paypal';

export type PaymentStatusEnum = 'pending' | 'completed' | 'failed' | 'processing' | 'cancelled' | 'refunded';

export type RestaurantStaffRoleEnum = 'staff' | 'manager' | 'chef' | 'cashier' | 'security' | 'cleaner' | 'supervisor' | 'sous_chef' | 'waiter' | 'host';

export type StaffStatusEnum = 'active' | 'inactive' | 'on_leave' | 'suspended' | 'terminated';

export type StaffShiftTypeEnum = 'morning' | 'afternoon' | 'evening' | 'night' | 'full_day' | 'split_shift';

export type StaffScheduleStatusEnum = 'scheduled' | 'confirmed' | 'in_progress' | 'completed' | 'absent' | 'late' | 'cancelled';

export type InventoryTransactionTypeEnum = 'purchase' | 'usage' | 'adjustment' | 'waste' | 'return' | 'transfer';

export type VoucherDiscountTypeEnum = 'percentage' | 'fixed_amount';

export type PromotionTypeEnum = 'percentage' | 'fixed_amount' | 'buy_one_get_one' | 'combo_deal' | 'happy_hour' | 'seasonal';

export type ReviewStatusEnum = 'active' | 'hidden' | 'flagged' | 'deleted';

export type RevenueReportTypeEnum = 'daily' | 'weekly' | 'monthly' | 'yearly';

export type ConversationTypeEnum = 'support' | 'feedback' | 'complaint' | 'inquiry';

export type ConversationStatusEnum = 'active' | 'resolved' | 'closed';

export type MessageTypeEnum = 'text' | 'image' | 'file' | 'system';

export type NotificationTypeEnum =
  | 'order_created' | 'order_confirmed' | 'order_preparing' | 'order_ready' | 'order_delivered' | 'order_cancelled'
  | 'order_payment_success' | 'order_payment_failed' | 'reservation_created' | 'reservation_confirmed'
  | 'reservation_cancelled' | 'reservation_reminder' | 'shift_assigned' | 'shift_reminder' | 'schedule_updated'
  | 'attendance_reminder' | 'new_review' | 'low_inventory' | 'menu_updated' | 'promotion_created'
  | 'voucher_expires_soon' | 'member_joined' | 'member_left' | 'role_changed' | 'organization_updated'
  | 'system_maintenance' | 'feature_announcement' | 'security_alert' | 'new_message' | 'conversation_started';

export type NotificationPriorityEnum = 'low' | 'medium' | 'high' | 'urgent';

export type NotificationStatusEnum = 'unread' | 'read' | 'archived';

// =============================================================================
// =============================================================================
// =============================================================================

export interface UserDataColumnShortly {
  id: string
  username: string
  email: string
  full_name: string
  phone_number: string
  avatar_url: string
  clerk_id: string
  // loyalty_points: string
  // total_orders: string
  // total_spent: string
}

export interface RestaurantDataColumnShortly {
  id: string
  name: string
  code: string
}

export interface CategoryDataColumnShortly {
  id: string
  name: string
  slug: string
}

export interface MenuDataColumnShortly {
  id: string
  name: string
  restaurants: RestaurantDataColumnShortly
}

export interface MenuItemDataColumnShortly {
  id: string;
  name: string;
  description?: string | null;
  price: number | string;
  image_url?: string | null;
  is_available: boolean;
  menus: MenuDataColumnShortly
  categories: CategoryDataColumnShortly
}

export interface RecipeDataColumnShortly {
  id: string
  name: string
  description: string | null
  menu_items: MenuItemDataColumnShortly
}

export interface InventoryItemDataColumnShortly {
  id: string;
  name: string;
  unit?: string;
}

export interface IngredientDataColumnShortly {
  id: string
  quantity: string | number | null
  unit: string
  notes: string | null
  recipes?: RecipeDataColumnShortly
  inventory_items?: InventoryItemDataColumnShortly
}

export interface TableDataColumnShortly {
  id: string
  table_number: string
  capacity: number | null
  location: string |null
  // status: string | number | null
  // qr_code: string | number | null
  restaurants: RestaurantDataColumnShortly
}

// ============================================================================
// Done
export interface CategoryDataColumn {
  id: string
  name: string
  slug: string
  description?: string | null
  createdAt: string
  displayOrder: number
  imageUrl?: string | null
  isActive: boolean
  parentId?: string | null
  updatedAt: string
  parentCategory?: CategoryDataColumnShortly | null
  childCategories: CategoryDataColumn[] | [],
  // menu_items_count: number
  _count?: {
    menuItems: number
  }
}

// Done
export interface MenuDataColumn {
  id: string
  name: string
  description?: string | null
  isActive: boolean
  createdAt: string
  updatedAt: string
  displayOrder: number
  imageUrl?: string | null
  restaurants: RestaurantDataColumnShortly
  _count?: {
    menuItems: number
  }
}

// Done
export interface MenuItemDataColumn {
  id: string
  menuId: string
  name: string
  description: string
  price: string
  imageUrl: string | null
  isAvailable: boolean
  createdAt: string
  updatedAt: string
  categoryId: string
  allergens: string[]
  calories: number | null
  dietaryInfo: string[]
  displayOrder: number
  isFeatured: boolean
  preparationTime: number | null
  menus: MenuDataColumnShortly
  categories: CategoryDataColumnShortly
}

// Done
export interface RecipeDataColumn {
  id: string;
  name: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
  cookTime?: number | null;
  instructions?: string;
  prepTime?: number | null;
  servingSize?: number;
  ingredients?: IngredientDataColumnShortly[] | [];
  menuItems: MenuItemDataColumnShortly
}

// Done
export interface IngredientDataColumn {
  id: string
  name: string
  description: string | undefined
  unit: string
  quantity: number | undefined
  // quantity: string | number | null
  minQuantity: number | undefined
  // min_quantity: string | number | null
  maxQuantity: number | undefined
  // max_quantity: string | number | null
  createdAt: string | Date
  updatedAt: string | Date
  expiryDate: string | Date | null
  supplier: string | null
  unitCost: number | undefined
  // unit_cost: string | number | null
  restaurants: RestaurantDataColumnShortly
  transactions: [] | null
  recipeIngredients?: IngredientDataColumnShortly[]
  _count?: {
    recipeIngredients: number
  }
}

// Done
export interface TableDataColumn {
  id: string
  restaurantId: string
  tableNumber: string
  capacity: number | null
  location: string |null
  status: string | number | null
  qrCode: string | number | null
  createdAt: string | number | null
  updatedAt: string | Date
  restaurants: RestaurantDataColumnShortly
  _count: {
    reservations: number
    tableOrders: number
  }
  // ??
}

// Done
export interface ReservationDataColumn {
  id: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  partySize: number;
  reservationDate: string;
  durationHours: number;
  status: ReservationStatusEnum;
  specialRequests?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  tables?: TableDataColumnShortly | null;
  customers?: UserDataColumnShortly | null;
  // _count?: {
  //
  // }
}

// =============================================================================
// =============================================================================
// =============================================================================

// =============================================================================
// =============================================================================
// =============================================================================

// =============================================================================
// =============================================================================
// =============================================================================

// MAIN INTERFACES

// =============================================================================
// API Interfaces
// =============================================================================
// 1. Address Interface
export interface AddressInterface {
  id: string;
  user_id: string;
  recipient_name: string;
  recipient_phone: string;
  street_address: string;
  ward?: string;
  district: string;
  city: string;
  country: string;
  created_at: string;
  updated_at: string;
  is_default: boolean;
  user?: UserInterface;
  orders?: OrderInterface[];
}

// =============================================================================
// API Interfaces
// =============================================================================
// 2. Category Interface
export interface CategoryInterface {
  id: string;
  name: string;
  slug: string;
  description?: string;
  created_at: string;
  display_order: number;
  image_url?: string;
  is_active: boolean;
  parent_id?: string;
  updated_at: string;
  parent_category?: CategoryInterface;
  child_categories?: CategoryInterface[];
  menu_items?: MenuItemInterface[];
}

// =============================================================================
// API Interfaces
// =============================================================================
// 3. Conversation Interface
export interface ConversationInterface {
  id: string;
  type: ConversationTypeEnum;
  created_at: string;
  updated_at: string;
  customer_id?: string;
  last_message_at?: string;
  restaurant_id?: string;
  staff_id?: string;
  status: ConversationStatusEnum;
  title?: string;
  customer?: UserInterface;
  restaurant?: RestaurantInterface;
  staff?: UserInterface;
  messages?: MessageInterface[];
}

// =============================================================================
// API Interfaces
// =============================================================================
// 4. Message Interface
export interface MessageInterface {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  message_type: MessageTypeEnum;
  created_at: string;
  attachments: string[];
  is_read: boolean;
  conversation?: ConversationInterface;
  sender?: UserInterface;
}

// =============================================================================
// API Interfaces
// =============================================================================
// 5. Organization Interface
export interface OrganizationInterface {
  id: string;
  name: string;
  code: string;
  description?: string;
  owner_id: string;
  created_at: string;
  updated_at: string;
  logo_url?: string;
  clerk_id?: string;
  clerk_slug?: string;
  owner?: UserInterface;
  chains?: RestaurantChainInterface[];
  restaurants?: RestaurantInterface[];
  memberships?: OrganizationMembershipInterface[];
}

// =============================================================================
// API Interfaces
// =============================================================================
// 6. Organization Membership Interface
export interface OrganizationMembershipInterface {
  id: string;
  clerk_id: string;
  organization_id: string;
  user_id: string;
  role: OrganizationRoleEnum;
  created_at: string;
  updated_at: string;
  joined_at?: string;
  invited_at?: string;
  organization?: OrganizationInterface;
  user?: UserInterface;
}

// =============================================================================
// API Interfaces
// =============================================================================
// 7. Restaurant Chain Interface
export interface RestaurantChainInterface {
  id: string;
  name: string;
  description?: string;
  created_at: string;
  updated_at: string;
  logo_url?: string;
  organization_id: string;
  organization?: OrganizationInterface;
  restaurants?: RestaurantInterface[];
}

// =============================================================================
// API Interfaces
// =============================================================================
// 8. Restaurant Interface
export interface RestaurantInterface {
  id: string;
  organization_id: string;
  chain_id?: string;
  code: string;
  name: string;
  address: string;
  phone_number?: string;
  description?: string;
  created_at: string;
  updated_at: string;
  manager_id?: string;
  cover_url?: string;
  email?: string;
  logo_url?: string;
  opening_hours?: Record<string, unknown>;
  status: RestaurantStatusEnum;
  chain?: RestaurantChainInterface;
  manager?: UserInterface;
  organization?: OrganizationInterface;
  conversations?: ConversationInterface[];
  inventory_items?: InventoryItemInterface[];
  menus?: MenuInterface[];
  orders?: OrderInterface[];
  promotions?: PromotionInterface[];
  staffs?: RestaurantStaffInterface[];
  revenue_reports?: RevenueReportInterface[];
  reviews?: ReviewInterface[];
  staff_attendance?: StaffAttendanceInterface[];
  staff_schedules?: StaffScheduleInterface[];
  tables?: TableInterface[];
  vouchers?: VoucherInterface[];
}

// =============================================================================
// API Interfaces
// =============================================================================
// 9. Menu Interface
export interface MenuInterface {
  id: string;
  restaurant_id: string;
  name: string;
  description?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  display_order: number;
  image_url?: string;
  restaurant?: RestaurantInterface;
  menu_items?: MenuItemInterface[];
}

// =============================================================================
// API Interfaces
// =============================================================================
// 10. Menu Item Interface
export interface MenuItemInterface {
  id: string;
  menuId: string;
  name: string;
  description?: string;
  price: number;
  imageUrl?: string;
  isAvailable: boolean;
  createdAt: string;
  updatedAt: string;
  categoryId?: string;
  allergens: string[];
  calories?: number;
  dietaryInfo: string[];
  displayOrder: number;
  isFeatured: boolean;
  preparationTime?: number;
  category?: CategoryInterface;
  menu?: MenuInterface;
  orderItems?: OrderItemInterface[];
  recipes?: RecipeInterface[];
  reviews?: ReviewInterface[];
}


// =============================================================================
// API Interfaces
// =============================================================================
// Legacy MenuItem for backward compatibility

// =============================================================================
// API Interfaces
// =============================================================================
// 11. Table Interface
export interface TableInterface {
  id: string;
  restaurant_id: string;
  table_number: string;
  capacity: number;
  location?: string;
  status: TableStatusEnum;
  qr_code?: string;
  created_at: string;
  updated_at: string;
  restaurant?: RestaurantInterface;
  reservations?: ReservationInterface[];
  table_orders?: TableOrderInterface[];
}

// =============================================================================
// API Interfaces
// =============================================================================
// 12. Reservation Interface
export interface ReservationInterface {
  id: string;
  table_id: string;
  customer_id?: string;
  customer_name: string;
  customer_phone: string;
  customer_email?: string;
  party_size: number;
  reservation_date: string;
  duration_hours: number;
  status: ReservationStatusEnum;
  special_requests?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
  customer?: UserInterface;
  table?: TableInterface;
}

// =============================================================================
// API Interfaces
// =============================================================================
// 13. Table Order Interface
export interface TableOrderInterface {
  id: string;
  table_id: string;
  order_id?: string;
  session_code: string;
  status: TableOrderStatusEnum;
  opened_at: string;
  closed_at?: string;
  total_amount?: number;
  staff_id?: string;
  table?: TableInterface;
  order?: OrderInterface;
  staff?: UserInterface;
}

// =============================================================================
// API Interfaces
// =============================================================================
// 14. Order Interface
export interface OrderInterface {
  id: string;
  order_code: string;
  total_amount: number;
  discount_amount: number;
  final_amount: number;
  status: OrderStatusEnum;
  payment_status: PaymentStatusEnum;
  notes?: string;
  created_at: string;
  updated_at: string;
  address_id?: string;
  customer_id: string;
  delivery_fee: number;
  estimated_time?: number;
  order_type: OrderTypeEnum;
  restaurant_id: string;
  tax_amount: number;
  address?: AddressInterface;
  customer?: UserInterface;
  restaurant?: RestaurantInterface;
  order_items?: OrderItemInterface[];
  order_history?: OrderStatusHistoryInterface[];
  payments?: PaymentInterface[];
  reviews?: ReviewInterface[];
  table_orders?: TableOrderInterface[];
  voucher_usages?: VoucherUsageInterface[];
}

// =============================================================================
// API Interfaces
// =============================================================================
// 15. Order Item Interface
export interface OrderItemInterface {
  id: string;
  order_id: string;
  quantity: number;
  created_at: string;
  menu_item_id: string;
  cooking_status: CookingStatusEnum;
  prepared_at?: string;
  served_at?: string;
  special_instructions?: string;
  total_price: number;
  unit_price: number;
  order?: OrderInterface;
  menu_item?: MenuItemInterface;
}

// =============================================================================
// API Interfaces
// =============================================================================
// 16. Order Status History Interface
export interface OrderStatusHistoryInterface {
  id: string;
  order_id: string;
  status: OrderStatusEnum;
  changed_by_user_id?: string;
  notes?: string;
  created_at: string;
  order?: OrderInterface;
  user?: UserInterface;
}

// =============================================================================
// API Interfaces
// =============================================================================
// 17. Payment Interface
export interface PaymentInterface {
  id: string;
  order_id: string;
  amount: number;
  method: PaymentMethodEnum;
  status: PaymentStatusEnum;
  provider?: string;
  transaction_id?: string;
  gateway_response?: Record<string, unknown>;
  processed_at?: string;
  created_at: string;
  updated_at: string;
  order?: OrderInterface;
}

// =============================================================================
// API Interfaces
// =============================================================================
// 18. Restaurant Staff Interface
export interface RestaurantStaffInterface {
  id: string;
  restaurant_id: string;
  user_id: string;
  role: RestaurantStaffRoleEnum;
  status: StaffStatusEnum;
  joined_at: string;
  left_at?: string;
  hourly_rate?: number;
  restaurant?: RestaurantInterface;
  user?: UserInterface;
}

// =============================================================================
// API Interfaces
// =============================================================================
// 19. Staff Schedule Interface
export interface StaffScheduleInterface {
  id: string;
  staff_id: string;
  restaurant_id: string;
  shift_date: string;
  shift_type: StaffShiftTypeEnum;
  start_time: string;
  end_time: string;
  status: StaffScheduleStatusEnum;
  notes?: string;
  created_at: string;
  updated_at: string;
  restaurant?: RestaurantInterface;
  staff?: UserInterface;
  attendance?: StaffAttendanceInterface[];
}

// =============================================================================
// API Interfaces
// =============================================================================
// 20. Staff Attendance Interface
export interface StaffAttendanceInterface {
  id: string;
  staff_id: string;
  restaurant_id: string;
  schedule_id?: string;
  work_date: string;
  check_in_time?: string;
  check_out_time?: string;
  break_duration?: number;
  overtime_hours?: number;
  total_hours?: number;
  notes?: string;
  created_at: string;
  updated_at: string;
  restaurant?: RestaurantInterface;
  schedule?: StaffScheduleInterface;
  staff?: UserInterface;
}

// =============================================================================
// API Interfaces
// =============================================================================
// 21. Inventory Item Interface
export interface InventoryItemInterface {
  id: string;
  restaurant_id: string;
  name: string;
  description?: string;
  unit: string;
  quantity: number;
  min_quantity?: number;
  max_quantity?: number;
  created_at: string;
  updated_at: string;
  expiry_date?: string;
  supplier?: string;
  unit_cost?: number;
  restaurant?: RestaurantInterface;
  transactions?: InventoryTransactionInterface[];
  recipe_ingredients?: RecipeIngredientInterface[];
}

// =============================================================================
// API Interfaces
// =============================================================================
// 22. Inventory Transaction Interface
export interface InventoryTransactionInterface {
  id: string;
  inventory_item_id: string;
  type: InventoryTransactionTypeEnum;
  quantity: number;
  created_at: string;
  invoice_number?: string;
  notes?: string;
  supplier?: string;
  total_cost?: number;
  unit_cost?: number;
  inventory_item?: InventoryItemInterface;
}

// =============================================================================
// API Interfaces
// =============================================================================
// 23. Recipe Interface
export interface RecipeInterface {
  id: string;
  menu_item_id: string;
  name: string;
  description?: string;
  created_at: string;
  updated_at: string;
  cook_time?: number;
  instructions?: string;
  prep_time?: number;
  serving_size?: number;
  menu_item?: MenuItemInterface;
  ingredients?: RecipeIngredientInterface[];
}

// =============================================================================
// API Interfaces
// =============================================================================
// 24. Recipe Ingredient Interface
export interface RecipeIngredientInterface {
  id: string;
  recipe_id: string;
  inventory_item_id: string;
  quantity: number;
  unit: string;
  notes?: string;
  recipe?: RecipeInterface;
  inventory_item?: InventoryItemInterface;
}

// =============================================================================
// API Interfaces
// =============================================================================
// 25. Voucher Interface
export interface VoucherInterface {
  id: string;
  code: string;
  description?: string;
  discount_type: VoucherDiscountTypeEnum;
  discount_value: number;
  min_order_value?: number;
  max_discount?: number;
  start_date: string;
  end_date: string;
  usage_limit?: number;
  used_count: number;
  is_active: boolean;
  restaurant_id?: string;
  created_at: string;
  name: string;
  updated_at: string;
  restaurant?: RestaurantInterface;
  usages?: VoucherUsageInterface[];
}

// =============================================================================
// API Interfaces
// =============================================================================
// 26. Voucher Usage Interface
export interface VoucherUsageInterface {
  id: string;
  voucher_id: string;
  user_id: string;
  order_id?: string;
  used_at: string;
  voucher?: VoucherInterface;
  user?: UserInterface;
  order?: OrderInterface;
}

// =============================================================================
// API Interfaces
// =============================================================================
// 27. Promotion Interface
export interface PromotionInterface {
  id: string;
  restaurant_id: string;
  name: string;
  description?: string;
  type: PromotionTypeEnum;
  discount_value: number;
  conditions?: Record<string, unknown>;
  applicable_items: string[];
  time_restrictions?: Record<string, unknown>;
  start_date: string;
  end_date: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  restaurant?: RestaurantInterface;
}

// =============================================================================
// API Interfaces
// =============================================================================
// 28. Review Interface
export interface ReviewInterface {
  id: string;
  customer_id: string;
  restaurant_id?: string;
  order_id?: string;
  menu_item_id?: string;
  rating: number;
  title?: string;
  content?: string;
  photos: string[];
  status: ReviewStatusEnum;
  response?: string;
  responded_at?: string;
  created_at: string;
  updated_at: string;
  customer?: UserInterface;
  restaurant?: RestaurantInterface;
  order?: OrderInterface;
  menu_item?: MenuItemInterface;
}

// =============================================================================
// API Interfaces
// =============================================================================
// 29. Revenue Report Interface
export interface RevenueReportInterface {
  id: string;
  restaurant_id: string;
  report_date: string;
  report_type: RevenueReportTypeEnum;
  total_revenue: number;
  total_orders: number;
  total_customers: number;
  avg_order_value?: number;
  dine_in_revenue?: number;
  takeaway_revenue?: number;
  delivery_revenue?: number;
  popular_items?: Record<string, unknown>;
  payment_methods_breakdown?: Record<string, unknown>;
  hourly_breakdown?: Record<string, unknown>;
  created_at: string;
  restaurant?: RestaurantInterface;
}

// =============================================================================
// API Interfaces
// =============================================================================
// 30. User Interface
export interface UserInterface {
  id: string;
  username?: string;
  email: string;
  first_name?: string;
  last_name?: string;
  full_name?: string;
  phone_code?: string;
  phone_number?: string;
  avatar_url?: string;
  email_verified_at?: string;
  phone_verified_at?: string;
  status: UserStatusEnum;
  role: UserRoleEnum;
  created_at: string;
  updated_at: string;
  clerk_id?: string;
  date_of_birth?: string;
  gender?: string;
  loyalty_points: number;
  total_orders: number;
  total_spent: number;
  password_hash?: string;
  activity_status: UserActivityStatusEnum;
  is_online?: boolean;
  last_activity_at?: string;
  last_seen_at?: string;
  // Clerk fields
  has_image?: boolean;
  primary_email_address_id?: string;
  password_enabled?: boolean;
  two_factor_enabled?: boolean;
  totp_enabled?: boolean;
  backup_code_enabled?: boolean;
  banned?: boolean;
  locked?: boolean;
  lockout_expires_in_seconds?: number;
  delete_self_enabled?: boolean;
  create_organization_enabled?: boolean;
  create_organizations_limit?: number;
  legal_accepted_at?: string;
  last_sign_in_at?: string;
  public_metadata?: Record<string, unknown>;
  private_metadata?: Record<string, unknown>;
  unsafe_metadata?: Record<string, unknown>;
  email_addresses?: Record<string, unknown>[];
  phone_numbers?: Record<string, unknown>[];
  web3_wallets?: Record<string, unknown>[];
  external_accounts?: Record<string, unknown>[];
  enterprise_accounts?: Record<string, unknown>[];
  passkeys?: Record<string, unknown>[];
  // Relations
  addresses?: AddressInterface[];
  conversations_as_customer?: ConversationInterface[];
  conversations_as_staff?: ConversationInterface[];
  messages_sent?: MessageInterface[];
  order_status_history?: OrderStatusHistoryInterface[];
  orders?: OrderInterface[];
  organizations_owned?: OrganizationInterface[];
  organization_memberships?: OrganizationMembershipInterface[];
  reservations?: ReservationInterface[];
  restaurant_staffs?: RestaurantStaffInterface[];
  restaurants_managed?: RestaurantInterface[];
  reviews_written?: ReviewInterface[];
  staff_attendance?: StaffAttendanceInterface[];
  staff_schedules?: StaffScheduleInterface[];
  table_orders_staffed?: TableOrderInterface[];
  user_statistics?: UserStatisticsInterface;
  voucher_usages?: VoucherUsageInterface[];
  notifications?: NotificationInterface[];
}

// =============================================================================
// API Interfaces
// =============================================================================
// 31. User Statistics Interface
export interface UserStatisticsInterface {
  id: string;
  user_id: string;
  total_reservations: number;
  successful_reservations: number;
  cancelled_reservations: number;
  no_show_reservations: number;
  total_orders: number;
  completed_orders: number;
  cancelled_orders: number;
  total_spent: number;
  loyalty_points: number;
  favorite_restaurant_id?: string;
  last_order_date?: string;
  last_reservation_date?: string;
  created_at: string;
  updated_at: string;
  user?: UserInterface;
}

// =============================================================================
// API Interfaces
// =============================================================================
// 32. Notification Interface
export interface NotificationInterface {
  id: string;
  title: string;
  message: string;
  type: NotificationTypeEnum;
  priority: NotificationPriorityEnum;
  status: NotificationStatusEnum;
  user_id: string;
  related_id?: string;
  related_type?: string;
  action_url?: string;
  metadata?: Record<string, unknown>;
  read_at?: string;
  scheduled_at?: string;
  expires_at?: string;
  created_at: string;
  updated_at: string;
  user?: UserInterface;
}

// =============================================================================
// UTILITY INTERFACES
// =============================================================================

export interface PaginationInterface {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiResponseInterface<T> {
  success: boolean;
  data: T;
  message?: string;
  pagination?: PaginationInterface;
  errors?: string[];
}

// Create/Update types
export type CreateUserInterface = Omit<UserInterface, 'id' | 'created_at' | 'updated_at'>;
export type UpdateUserInterface = Partial<Omit<UserInterface, 'id'>> & { id: string };
export type CreateOrderInterface = Omit<OrderInterface, 'id' | 'created_at' | 'updated_at'>;
export type UpdateOrderInterface = Partial<Omit<OrderInterface, 'id'>> & { id: string };
export type CreateMenuItemInterface = Omit<MenuItemInterface, 'id' | 'created_at' | 'updated_at'>;
export type UpdateMenuItemInterface = Partial<Omit<MenuItemInterface, 'id'>> & { id: string };
export type CreateRestaurantInterface = Omit<RestaurantInterface, 'id' | 'created_at' | 'updated_at'>;
export type UpdateRestaurantInterface = Partial<Omit<RestaurantInterface, 'id'>> & { id: string };

// Filter interfaces
export interface UserFiltersInterface {
  role?: UserRoleEnum;
  status?: UserStatusEnum;
  search?: string;
  is_online?: boolean;
}

export interface OrderFiltersInterface {
  status?: OrderStatusEnum;
  order_type?: OrderTypeEnum;
  restaurant_id?: string;
  customer_id?: string;
  date_from?: string;
  date_to?: string;
}

export interface MenuItemFiltersInterface {
  category_id?: string;
  is_available?: boolean;
  is_featured?: boolean;
  restaurant_id?: string;
  search?: string;
  price_min?: number;
  price_max?: number;
}

// Statistics interfaces
export interface RestaurantStatsInterface {
  total_orders: number;
  total_revenue: number;
  avg_order_value: number;
  popular_items: MenuItemInterface[];
  rating_average: number;
  total_reviews: number;
}

export interface UserOrderStatsInterface {
  total_orders: number;
  total_spent: number;
  favorite_items: MenuItemInterface[];
  recent_orders: OrderInterface[];
}

/* ========================================================================== */
/* ========================================================================== */
/* ========================================================================== */
/* ========================================================================== */
/* ========================================================================== */
/* ========================================================================== */
/* ========================================================================== */
/* ========================================================================== */
/* ========================================================================== */
/* ========================================================================== */

// types.ts

/* ======================================================
   Scalar helpers
====================================================== */

export type Decimal = string;

/* ======================================================
   Enums (mirror Prisma)
====================================================== */

export enum AuthProvider {
  google = "google",
  facebook = "facebook",
  apple = "apple",
  microsoft = "microsoft",
  email = "email",
  phone = "phone",
}

export enum UserStatus {
  active = "active",
  inactive = "inactive",
  banned = "banned",
  suspended = "suspended",
  pendingVerification = "pendingVerification",
  locked = "locked",
  onLeave = "onLeave",
}

export enum UserActivityStatus {
  available = "available",
  busy = "busy",
  doNotDisturb = "doNotDisturb",
  away = "away",
  offline = "offline",
  invisible = "invisible",
}

export enum UserRole {
  customer = "customer",
  staff = "staff",
  manager = "manager",
  admin = "admin",
  master = "master",
  deliver = "deliver",
}

export enum OrganizationRole {
  admin = "admin",
  member = "member",
  guest = "guest",
}

export enum RestaurantStatus {
  active = "active",
  inactive = "inactive",
  maintenance = "maintenance",
  closed = "closed",
}

export enum TableStatus {
  available = "available",
  occupied = "occupied",
  reserved = "reserved",
  maintenance = "maintenance",
  outOfOrder = "outOfOrder",
}

export enum ReservationStatus {
  pending = "pending",
  confirmed = "confirmed",
  seated = "seated",
  completed = "completed",
  cancelled = "cancelled",
  noShow = "noShow",
}

export enum TableOrderStatus {
  active = "active",
  completed = "completed",
  cancelled = "cancelled",
}

export enum OrderType {
  dineIn = "dineIn",
  takeaway = "takeaway",
  delivery = "delivery",
}

export enum OrderStatus {
  pending = "pending",
  confirmed = "confirmed",
  preparing = "preparing",
  ready = "ready",
  served = "served",
  completed = "completed",
  cancelled = "cancelled",
}

export enum CookingStatus {
  pending = "pending",
  preparing = "preparing",
  cooking = "cooking",
  ready = "ready",
  served = "served",
  cancelled = "cancelled",
}

export enum PaymentMethod {
  cash = "cash",
  card = "card",
  bankTransfer = "bankTransfer",
  momo = "momo",
  zalopay = "zalopay",
  viettelpay = "viettelpay",
  vnpay = "vnpay",
  shopeepay = "shopeepay",
  paypal = "paypal",
}

export enum PaymentStatus {
  pending = "pending",
  completed = "completed",
  failed = "failed",
  processing = "processing",
  cancelled = "cancelled",
  refunded = "refunded",
}

export enum RestaurantStaffRole {
  staff = "staff",
  manager = "manager",
  chef = "chef",
  cashier = "cashier",
  security = "security",
  cleaner = "cleaner",
  supervisor = "supervisor",
  sousChef = "sousChef",
  waiter = "waiter",
  host = "host",
}

export enum StaffStatus {
  active = "active",
  inactive = "inactive",
  onLeave = "onLeave",
  suspended = "suspended",
  terminated = "terminated",
}

export enum StaffShiftType {
  morning = "morning",
  afternoon = "afternoon",
  evening = "evening",
  night = "night",
  fullDay = "fullDay",
  splitShift = "splitShift",
}

export enum StaffScheduleStatus {
  scheduled = "scheduled",
  confirmed = "confirmed",
  inProgress = "inProgress",
  completed = "completed",
  absent = "absent",
  late = "late",
  cancelled = "cancelled",
}

export enum InventoryTransactionType {
  purchase = "purchase",
  usage = "usage",
  adjustment = "adjustment",
  waste = "waste",
  return = "return",
  transfer = "transfer",
}

export enum VoucherDiscountType {
  percentage = "percentage",
  fixedAmount = "fixedAmount",
}

export enum PromotionType {
  percentage = "percentage",
  fixedAmount = "fixedAmount",
  buyOneGetOne = "buyOneGetOne",
  comboDeal = "comboDeal",
  happyHour = "happyHour",
  seasonal = "seasonal",
}

export enum ReviewStatus {
  active = "active",
  hidden = "hidden",
  flagged = "flagged",
  deleted = "deleted",
}

export enum RevenueReportType {
  daily = "daily",
  weekly = "weekly",
  monthly = "monthly",
  yearly = "yearly",
}

export enum ConversationType {
  support = "support",
  feedback = "feedback",
  complaint = "complaint",
  inquiry = "inquiry",
}

export enum ConversationStatus {
  active = "active",
  resolved = "resolved",
  closed = "closed",
}

export enum MessageType {
  text = "text",
  image = "image",
  file = "file",
  system = "system",
}

export enum NotificationType {
  orderCreated = "orderCreated",
  orderConfirmed = "orderConfirmed",
  orderPreparing = "orderPreparing",
  orderReady = "orderReady",
  orderDelivered = "orderDelivered",
  orderCancelled = "orderCancelled",
  orderPaymentSuccess = "orderPaymentSuccess",
  orderPaymentFailed = "orderPaymentFailed",
  reservationCreated = "reservationCreated",
  reservationConfirmed = "reservationConfirmed",
  reservationCancelled = "reservationCancelled",
  reservationReminder = "reservationReminder",
  shiftAssigned = "shiftAssigned",
  shiftReminder = "shiftReminder",
  scheduleUpdated = "scheduleUpdated",
  attendanceReminder = "attendanceReminder",
  newReview = "newReview",
  lowInventory = "lowInventory",
  menuUpdated = "menuUpdated",
  promotionCreated = "promotionCreated",
  voucherExpiresSoon = "voucherExpiresSoon",
  memberJoined = "memberJoined",
  memberLeft = "memberLeft",
  roleChanged = "roleChanged",
  organizationUpdated = "organizationUpdated",
  systemMaintenance = "systemMaintenance",
  featureAnnouncement = "featureAnnouncement",
  securityAlert = "securityAlert",
  newMessage = "newMessage",
  conversationStarted = "conversationStarted",
}

export enum NotificationPriority {
  low = "low",
  medium = "medium",
  high = "high",
  urgent = "urgent",
}

export enum NotificationStatus {
  unread = "unread",
  read = "read",
  archived = "archived",
}

export enum DeliveryVehicle {
  motorcycle = "motorcycle",
  bicycle = "bicycle",
  car = "car",
  scooter = "scooter",
  walking = "walking",
}

export enum DeliveryStaffStatus {
  available = "available",
  busy = "busy",
  offline = "offline",
  onBreak = "onBreak",
  maintenance = "maintenance",
}

export enum DeliveryStatus {
  assigned = "assigned",
  accepted = "accepted",
  pickedUp = "pickedUp",
  inTransit = "inTransit",
  delivered = "delivered",
  failed = "failed",
  cancelled = "cancelled",
}

export enum SupplierStatus {
  active = "active",
  inactive = "inactive",
  suspended = "suspended",
  blacklisted = "blacklisted",
}

export enum PurchaseOrderStatus {
  draft = "draft",
  sent = "sent",
  confirmed = "confirmed",
  partiallyReceived = "partiallyReceived",
  received = "received",
  cancelled = "cancelled",
}

export enum WarehouseReceiptStatus {
  draft = "draft",
  pending = "pending",
  approved = "approved",
  received = "received",
  cancelled = "cancelled",
}

export enum WarehouseIssueStatus {
  draft = "draft",
  pending = "pending",
  approved = "approved",
  issued = "issued",
  cancelled = "cancelled",
}

export enum WarehouseIssuePurpose {
  cooking = "cooking",
  waste = "waste",
  transfer = "transfer",
  adjustment = "adjustment",
  sample = "sample",
  maintenance = "maintenance",
  other = "other",
}

export enum InventoryUnit {
  kg = "kg",
  gram = "gram",
  liter = "liter",
  ml = "ml",
  piece = "piece",
  box = "box",
  bag = "bag",
  bottle = "bottle",
  can = "can",
  pack = "pack",
  dozen = "dozen",
  case = "case",
  carton = "carton",
  pallet = "pallet",
  meter = "meter",
  cm = "cm",
  inch = "inch",
  foot = "foot",
  yard = "yard",
  gallon = "gallon",
  quart = "quart",
  pint = "pint",
  cup = "cup",
  tablespoon = "tablespoon",
  teaspoon = "teaspoon",
  ounce = "ounce",
  pound = "pound",
  ton = "ton",
  other = "other",
}

export enum AnalyticsEvent {
  pageView = "pageView",
  menuItemView = "menuItemView",
  orderCreated = "orderCreated",
  orderCompleted = "orderCompleted",
  userRegistration = "userRegistration",
  reservationCreated = "reservationCreated",
  reviewSubmitted = "reviewSubmitted",
  searchPerformed = "searchPerformed",
  deliveryAssigned = "deliveryAssigned",
  deliveryCompleted = "deliveryCompleted",
  inventoryLow = "inventoryLow",
  supplierOrderCreated = "supplierOrderCreated",
  warehouseReceiptCreated = "warehouseReceiptCreated",
  warehouseIssueCreated = "warehouseIssueCreated",
  staffCheckIn = "staffCheckIn",
  staffCheckOut = "staffCheckOut",
  paymentProcessed = "paymentProcessed",
  voucherUsed = "voucherUsed",
  promotionApplied = "promotionApplied",
}

export enum KpiPeriod {
  daily = "daily",
  weekly = "weekly",
  monthly = "monthly",
  quarterly = "quarterly",
  yearly = "yearly",
}

export enum AuditAction {
  create = "create",
  update = "update",
  delete = "delete",
  login = "login",
  logout = "logout",
  export = "export",
  import_ = "import", // "import" is reserved word in some contexts; alias if needed
  approve = "approve",
  reject = "reject",
  cancel = "cancel",
  checkIn = "checkIn",
  checkOut = "checkOut",
  assign = "assign",
  unassign = "unassign",
  activate = "activate",
  deactivate = "deactivate",
}

/* ======================================================
   Interfaces (scalar fields only; relations load tuỳ query)
====================================================== */

/* ---------- CORE / AUTH ---------- */

export interface User {
  id: string;
  username: string | null;
  email: string;
  firstName: string | null;
  lastName: string | null;
  fullName: string | null;
  phoneCode: string | null;
  phoneNumber: string | null;
  avatarUrl: string | null;
  emailVerifiedAt: Date | null;
  phoneVerifiedAt: Date | null;
  status: UserStatus;
  role: UserRole;
  activityStatus: UserActivityStatus;
  isOnline: boolean;
  lastActivityAt: Date | null;
  lastSeenAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  dateOfBirth: Date | null;
  gender: string | null;
  loyaltyPoints: number;
  totalOrders: number;
  totalSpent: Decimal;

  passwordHash: string | null;
  lastSignInAt: Date | null;

  hasImage: boolean;
  passwordEnabled: boolean;
  twoFactorEnabled: boolean;
  totpEnabled: boolean;
  backupCodeEnabled: boolean;
  banned: boolean;
  locked: boolean;
  lockoutExpiresInSeconds: number | null;
  deleteSelfEnabled: boolean;
  createOrganizationEnabled: boolean;
  createOrganizationsLimit: number | null;
  legalAcceptedAt: Date | null;

  publicMetadata: unknown | null;
  privateMetadata: unknown | null;
  unsafeMetadata: unknown | null;
  emailAddresses: unknown | null;
  phoneNumbers: unknown | null;
  web3Wallets: unknown | null;
  externalAccounts: unknown | null;
  enterpriseAccounts: unknown | null;
  passkeys: unknown | null;
}

export interface UserIdentity {
  id: string;
  userId: string;
  provider: AuthProvider;
  providerUserId: string;
  email: string | null;
  emailVerified: boolean | null;
  raw: unknown | null;
  createdAt: Date;
  updatedAt: Date;
}

/* ---------- ORG / CHAIN / RESTAURANT ---------- */

export interface Organization {
  id: string;
  name: string;
  code: string;
  description: string | null;
  ownerId: string;
  createdAt: Date;
  updatedAt: Date;
  logoUrl: string | null;
  clerkId: string | null;
  clerkSlug: string | null;
}

export interface OrganizationMembership {
  id: string;
  organizationId: string;
  userId: string;
  role: OrganizationRole;
  createdAt: Date;
  updatedAt: Date;
  joinedAt: Date | null;
  invitedAt: Date | null;
}

export interface RestaurantChain {
  id: string;
  name: string;
  description: string | null;
  logoUrl: string | null;
  organizationId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Restaurant {
  id: string;
  organizationId: string;
  chainId: string | null;
  code: string;
  name: string;
  address: string;
  phoneNumber: string | null;
  email: string | null;
  description: string | null;
  coverUrl: string | null;
  logoUrl: string | null;
  openingHours: unknown | null;
  status: RestaurantStatus;
  managerId: string | null;
  createdAt: Date;
  updatedAt: Date;
}

/* ---------- INTERNAL ACCESS ---------- */

export interface RestaurantUserRole {
  id: string;
  restaurantId: string;
  userId: string;
  role: RestaurantStaffRole;
  status: StaffStatus;
  hourlyRate: Decimal | null;
  joinedAt: Date;
  leftAt: Date | null;
}

/* ---------- CUSTOMER / ADDRESS / CHAT ---------- */

export interface Address {
  id: string;
  userId: string;
  recipientName: string;
  recipientPhone: string;
  streetAddress: string;
  ward: string | null;
  district: string;
  city: string;
  country: string;
  isDefault: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Conversation {
  id: string;
  type: ConversationType;
  customerId: string | null;
  restaurantId: string | null;
  staffId: string | null;
  title: string | null;
  status: ConversationStatus;
  lastMessageAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  messageType: MessageType;
  attachments: string[]; // URLs/paths
  isRead: boolean;
  createdAt: Date;
}

/* ---------- CATEGORY / MENU / RECIPE ---------- */

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  displayOrder: number;
  imageUrl: string | null;
  isActive: boolean;
  parentId: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface Menu {
  id: string;
  restaurantId: string;
  name: string;
  description: string | null;
  isActive: boolean;
  displayOrder: number;
  imageUrl: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface MenuItem {
  id: string;
  restaurantId: string;
  menuId: string;
  categoryId: string | null;
  name: string;
  description: string | null;
  price: Decimal;
  imageUrl: string | null;
  isAvailable: boolean;
  displayOrder: number;
  isFeatured: boolean;
  allergens: string[];
  calories: number | null;
  dietaryInfo: string[];
  preparationTime: number | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface Recipe {
  id: string;
  menuItemId: string;
  name: string;
  description: string | null;
  instructions: string | null;
  cookTime: number | null;
  prepTime: number | null;
  servingSize: number | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface RecipeIngredient {
  id: string;
  recipeId: string;
  inventoryItemId: string;
  quantity: Decimal;
  unit: string;
  notes: string | null;
}

/* ---------- OPTIONS (bổ sung) ---------- */

export interface OptionGroup {
  id: string;
  restaurantId: string;
  name: string;
  required: boolean | null;
  minSelect: number | null;
  maxSelect: number | null;
  displayOrder: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Option {
  id: string;
  groupId: string;
  name: string;
  priceDelta: Decimal | null;
  isAvailable: boolean;
  displayOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface MenuItemOptionGroup {
  id: string;
  menuItemId: string;
  groupId: string;
  displayOrder: number;
}

/* ---------- TABLE / RESERVATION ---------- */

export interface Table {
  id: string;
  restaurantId: string;
  tableNumber: string;
  capacity: number;
  location: string | null;
  status: TableStatus;
  qrCode: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface Reservation {
  id: string;
  tableId: string;
  customerId: string | null;
  customerName: string;
  customerPhone: string;
  customerEmail: string | null;
  partySize: number;
  reservationDate: Date;
  durationHours: Decimal;
  status: ReservationStatus;
  specialRequests: string | null;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;
  restaurantId: string | null;
}

export interface TableOrder {
  id: string;
  tableId: string;
  orderId: string | null;
  sessionCode: string;
  status: TableOrderStatus;
  openedAt: Date;
  closedAt: Date | null;
  totalAmount: Decimal | null;
  staffId: string | null;
  restaurantId: string | null;
}

/* ---------- CART (bổ sung) ---------- */

export interface Cart {
  id: string;
  userId: string;
  restaurantId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CartItem {
  id: string;
  cartId: string;
  menuItemId: string | null;
  retailProductId: string | null;
  quantity: number;
  unitPrice: Decimal;
  notes: string | null;
}

export interface CartItemOption {
  id: string;
  cartItemId: string;
  optionId: string;
  priceDelta: Decimal;
}

/* ---------- ORDER / PAYMENT / REVIEW / VOUCHER / PROMOTION ---------- */

export interface Order {
  id: string;
  orderCode: string;
  restaurantId: string;
  customerId: string;
  addressId: string | null;
  orderType: OrderType;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  totalAmount: Decimal;
  discountAmount: Decimal;
  taxAmount: Decimal;
  deliveryFee: Decimal;
  finalAmount: Decimal;
  estimatedTime: number | null;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;

  // delivery-related
  deliveryZoneId: string | null;
  deliveryNotes: string | null;
  deliveryRating: number | null;
}

export interface OrderItem {
  id: string;
  orderId: string;
  menuItemId: string;
  quantity: number;
  unitPrice: Decimal;
  totalPrice: Decimal;
  cookingStatus: CookingStatus;
  preparedAt: Date | null;
  servedAt: Date | null;
  specialInstructions: string | null;
  createdAt: Date;
}

export interface OrderItemOption {
  id: string;
  orderItemId: string;
  optionId: string;
  priceDelta: Decimal;
}

export interface OrderStatusHistory {
  id: string;
  orderId: string;
  status: OrderStatus;
  changedByUserId: string | null;
  notes: string | null;
  createdAt: Date;
}

export interface Payment {
  id: string;
  orderId: string;
  amount: Decimal;
  method: PaymentMethod;
  status: PaymentStatus;
  provider: string | null;
  transactionId: string | null;
  gatewayResponse: unknown | null;
  processedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  processedById: string | null;
  restaurantId: string | null;
}

export interface Review {
  id: string;
  customerId: string;
  restaurantId: string | null;
  orderId: string | null;
  menuItemId: string | null;
  rating: number;
  title: string | null;
  content: string | null;
  photos: string[];
  status: ReviewStatus;
  response: string | null;
  respondedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface Voucher {
  id: string;
  code: string;
  name: string;
  description: string | null;
  discountType: VoucherDiscountType;
  discountValue: Decimal;
  minOrderValue: Decimal | null;
  maxDiscount: Decimal | null;
  restaurantId: string | null;
  startDate: Date;
  endDate: Date;
  usageLimit: number | null;
  usedCount: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface VoucherUsage {
  id: string;
  voucherId: string;
  userId: string;
  orderId: string | null;
  usedAt: Date;
}

export interface Promotion {
  id: string;
  restaurantId: string;
  name: string;
  description: string | null;
  type: PromotionType;
  discountValue: Decimal;
  applicableItems: string[];
  conditions: unknown | null;
  timeRestrictions: unknown | null;
  isActive: boolean;
  startDate: Date;
  endDate: Date;
  createdAt: Date;
  updatedAt: Date;
}

/* ---------- DELIVERY ---------- */

export interface DeliveryStaff {
  id: string;
  userId: string;
  vehicleType: DeliveryVehicle;
  licensePlate: string | null;
  status: DeliveryStaffStatus;
  currentZone: string | null;
  maxCapacity: number;
  rating: Decimal | null;
  totalDeliveries: number;
  totalDistanceKm: Decimal;
  totalEarnings: Decimal;
  createdAt: Date;
  updatedAt: Date;
}

export interface Delivery {
  id: string;
  orderId: string;
  restaurantId: string;
  deliveryStaffId: string | null;
  status: DeliveryStatus;
  assignedAt: Date | null;
  pickedUpAt: Date | null;
  deliveredAt: Date | null;
  estimatedTimeMin: number | null;
  actualTimeMin: number | null;
  deliveryFee: Decimal;
  distanceKm: Decimal | null;
  notes: string | null;
  customerRating: number | null;
  customerFeedback: string | null;
  deliveryPhoto: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface DeliveryLocation {
  id: string;
  deliveryId: string;
  lat: Decimal;
  lng: Decimal;
  accuracyM: Decimal | null;
  headingDeg: Decimal | null;
  speedMps: Decimal | null;
  capturedAt: Date;
}

export interface DeliveryZone {
  id: string;
  restaurantId: string;
  name: string;
  polygonGeo: unknown;
  deliveryFee: Decimal;
  minOrder: Decimal | null;
  maxDistanceKm: Decimal | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

/* ---------- INVENTORY / WAREHOUSE / SUPPLY ---------- */

export interface Warehouse {
  id: string;
  restaurantId: string;
  name: string;
  address: string | null;
  contactName: string | null;
  contactPhone: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface InventoryItem {
  id: string;
  restaurantId: string;
  name: string;
  description: string | null;
  unit: InventoryUnit;
  quantity: Decimal;
  minQuantity: Decimal | null;
  maxQuantity: Decimal | null;
  expiryDate: Date | null;
  supplierName: string | null;
  unitCost: Decimal | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface InventoryTransaction {
  id: string;
  restaurantId: string;
  inventoryItemId: string;
  type: InventoryTransactionType;
  quantity: Decimal;
  totalCost: Decimal | null;
  unitCost: Decimal | null;
  invoiceNumber: string | null;
  supplierName: string | null;
  notes: string | null;
  createdAt: Date;
}

export interface InventoryBalance {
  id: string;
  restaurantId: string;
  warehouseId: string;
  inventoryItemId: string;
  balanceDate: Date;
  openingBalance: Decimal;
  receivedQty: Decimal;
  issuedQty: Decimal;
  adjustedQty: Decimal;
  closingBalance: Decimal;
  createdAt: Date;
  updatedAt: Date;
}

export interface Supplier {
  id: string;
  restaurantId: string;
  name: string;
  contactPerson: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
  taxCode: string | null;
  paymentTerms: string | null;
  rating: Decimal | null;
  status: SupplierStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface SupplierItem {
  id: string;
  supplierId: string;
  inventoryItemId: string;
  supplierSku: string | null;
  unitPrice: Decimal;
  minOrderQty: Decimal | null;
  leadTimeDays: number | null;
  isPreferred: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface PurchaseOrder {
  id: string;
  supplierId: string;
  restaurantId: string;
  orderNumber: string;
  status: PurchaseOrderStatus;
  orderDate: Date;
  expectedDate: Date | null;
  receivedDate: Date | null;
  totalAmount: Decimal;
  notes: string | null;
  createdById: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface PurchaseOrderItem {
  id: string;
  purchaseOrderId: string;
  inventoryItemId: string;
  quantity: Decimal;
  unitPrice: Decimal;
  totalPrice: Decimal;
  receivedQty: Decimal;
  notes: string | null;
}

export interface WarehouseReceipt {
  id: string;
  restaurantId: string;
  warehouseId: string;
  receiptNumber: string;
  supplierId: string | null;
  receiptDate: Date;
  status: WarehouseReceiptStatus;
  totalAmount: Decimal;
  notes: string | null;
  createdById: string;
  approvedById: string | null;
  approvedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface WarehouseReceiptItem {
  id: string;
  receiptId: string;
  inventoryItemId: string;
  quantity: Decimal;
  unitPrice: Decimal;
  totalPrice: Decimal;
  expiryDate: Date | null;
  batchNumber: string | null;
  notes: string | null;
}

export interface WarehouseIssue {
  id: string;
  restaurantId: string;
  warehouseId: string;
  issueNumber: string;
  issueDate: Date;
  status: WarehouseIssueStatus;
  purpose: WarehouseIssuePurpose;
  totalAmount: Decimal;
  notes: string | null;
  createdById: string;
  approvedById: string | null;
  approvedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface WarehouseIssueItem {
  id: string;
  issueId: string;
  inventoryItemId: string;
  quantity: Decimal;
  unitPrice: Decimal;
  totalPrice: Decimal;
  batchNumber: string | null;
  notes: string | null;
}

/* ---------- WAREHOUSE TRANSFER (bổ sung) ---------- */

export interface WarehouseTransfer {
  id: string;
  restaurantId: string;
  fromWarehouseId: string;
  toWarehouseId: string;
  transferNumber: string;
  status: string;
  transferDate: Date;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface WarehouseTransferItem {
  id: string;
  transferId: string;
  inventoryItemId: string;
  quantity: Decimal;
  notes: string | null;
}

/* ---------- TAX (bổ sung) ---------- */

export interface TaxRate {
  id: string;
  restaurantId: string;
  name: string;
  ratePct: Decimal;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface OrderTax {
  id: string;
  orderId: string;
  taxRateId: string;
  amount: Decimal;
}

/* ---------- MARKETPLACE ---------- */

export interface RetailProduct {
  id: string;
  inventoryItemId: string;
  restaurantId: string | null;
  name: string;
  slug: string;
  description: string | null;
  imageUrls: string[];
  price: Decimal;
  compareAtPrice: Decimal | null;
  isActive: boolean;
  stockQty: Decimal | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface Asset {
  id: string;
  bucket: string;
  path: string;
  mimeType: string | null;
  sizeBytes: number | null;
  createdBy: string | null;
  createdAt: Date;
}

/* ---------- SCHEDULE / ATTENDANCE ---------- */

export interface StaffSchedule {
  id: string;
  staffId: string;
  restaurantId: string;
  shiftDate: Date;
  shiftType: StaffShiftType;
  startTime: Date;
  endTime: Date;
  status: StaffScheduleStatus;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface StaffAttendance {
  id: string;
  staffId: string;
  restaurantId: string;
  scheduleId: string | null;
  workDate: Date;
  checkInTime: Date | null;
  checkOutTime: Date | null;
  breakMinutes: number | null;
  overtimeHours: Decimal | null;
  totalHours: Decimal | null;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;
}

/* ---------- REPORTING / ANALYTICS ---------- */

export interface RevenueReport {
  id: string;
  restaurantId: string;
  reportDate: Date;
  reportType: RevenueReportType;
  totalRevenue: Decimal;
  totalOrders: number;
  totalCustomers: number;
  avgOrderValue: Decimal | null;
  dineInRevenue: Decimal | null;
  takeawayRevenue: Decimal | null;
  deliveryRevenue: Decimal | null;
  popularItems: unknown | null;
  paymentBreakdown: unknown | null;
  hourlyBreakdown: unknown | null;
  createdAt: Date;
}

export interface KpiMetric {
  id: string;
  restaurantId: string;
  metricName: string;
  metricValue: Decimal;
  metricDate: Date;
  periodType: KpiPeriod;
  createdAt: Date;
}

export interface AnalyticsEventLog {
  id: string;
  eventType: AnalyticsEvent;
  entityType: string;
  entityId: string;
  restaurantId: string | null;
  userId: string | null;
  metadata: unknown | null;
  createdAt: Date;
}

/* ---------- NOTIFICATION / SYSTEM / AUDIT ---------- */

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: NotificationType;
  priority: NotificationPriority;
  status: NotificationStatus;
  relatedId: string | null;
  relatedType: string | null;
  actionUrl: string | null;
  metadata: unknown | null;
  readAt: Date | null;
  scheduledAt: Date | null;
  expiresAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface SystemConfig {
  id: string;
  configKey: string;
  configValue: unknown;
  description: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuditLog {
  id: string;
  tableName: string;
  recordId: string;
  action: AuditAction;
  oldValues: unknown | null;
  newValues: unknown | null;
  userId: string | null;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: Date;
}

/* ---------- USER STATISTICS ---------- */

export interface UserStatistics {
  id: string;
  userId: string;
  totalReservations: number;
  successfulReservations: number;
  cancelledReservations: number;
  noShowReservations: number;
  totalOrders: number;
  completedOrders: number;
  cancelledOrders: number;
  totalSpent: Decimal;
  loyaltyPoints: number;
  favoriteRestaurantId: string | null;
  lastOrderDate: Date | null;
  lastReservationDate: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

