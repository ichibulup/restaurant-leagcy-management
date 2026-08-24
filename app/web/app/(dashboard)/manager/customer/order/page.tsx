'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Search,
  MoreHorizontal,
  Eye,
  ShoppingBag,
  Calendar,
  Clock,
  Phone,
  DollarSign,
  TrendingUp,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Package,
  CreditCard,
  Download,
  RefreshCw,
  Star,
  Truck,
  ArrowUpRight,
  ArrowDownRight,
  Timer,
  Receipt,
  MessageSquare,
  FileText,
  Activity, MapPin
} from 'lucide-react';
import {
  CookingStatus,
  Order,
  OrderItem,
  OrderStatus,
  OrderStatusHistory,
  OrderType,
  Payment,
  PaymentMethod,
  PaymentStatus,
} from "@/lib/interfaces";
import { formatCurrency as formatCurrencyCore, formatDate, formatDateTime, formatTime } from "@/lib/utils/formatters";
import {
  getOrderStatusDisplayConfig,
  getOrderTypeDisplayConfig,
  getPaymentMethodDisplayLabel,
  getPaymentMethodIcon,
  getPaymentStatusDisplayConfig,
  renderRatingStars,
} from "@/lib/utils/renderers";

const mockCustomers = [
  { id: "cust-1", name: "Nguyễn Văn Minh", phone: "0901234567", email: "nguyen.minh@email.com" },
  { id: "cust-2", name: "Trần Thị Hương", phone: "0907654321", email: "tran.huong@company.vn" },
  { id: "cust-3", name: "Lê Hoàng Phúc", phone: "0912345678", email: "le.phuc@gmail.com" },
  { id: "cust-4", name: "Phạm Minh Tú", phone: "0938765432", email: "pham.tu@outlook.com" },
  { id: "cust-5", name: "Vũ Thành Đạt", phone: "0945123789", email: "vu.dat@email.vn" },
];

const mockStaff = [
  { id: "staff-1", name: "Trần Thị Mai" },
  { id: "staff-2", name: "Phạm Minh Tuấn" },
  { id: "staff-3", name: "Lê Hoàng Nam" },
];

const mockMenuItems = [
  { id: "menu-1", name: "Bò nướng lá lốt" },
  { id: "menu-2", name: "Gỏi cuốn tôm thịt" },
  { id: "menu-3", name: "Bia Sài Gòn" },
  { id: "menu-4", name: "Set ăn chay đặc biệt" },
  { id: "menu-5", name: "Nước ép cam tươi" },
  { id: "menu-6", name: "Bánh flan" },
  { id: "menu-7", name: "Phở bò đặc biệt" },
  { id: "menu-8", name: "Chả giò" },
  { id: "menu-9", name: "Trà đá" },
  { id: "menu-10", name: "Cơm tấm sườn nướng" },
  { id: "menu-11", name: "Canh chua cá" },
  { id: "menu-12", name: "Nước ngọt" },
  { id: "menu-13", name: "Lẩu Thái hải sản" },
  { id: "menu-14", name: "Bánh tráng nướng" },
];

const mockOrders: Order[] = [
  {
    id: "order-1",
    orderCode: "ORD-2024-001",
    restaurantId: "res-1",
    customerId: "cust-1",
    orderType: OrderType.dineIn,
    status: OrderStatus.completed,
    paymentStatus: PaymentStatus.completed,
    totalAmount: "624750",
    discountAmount: "59500",
    taxAmount: "59500",
    serviceCharge: "29750",
    tipAmount: "0",
    deliveryFee: "0",
    finalAmount: "624750",
    currency: "VND",
    deliveryRating: 5,
    notes: "Khách VIP - sinh nhật",
    createdAt: new Date("2024-03-30T19:45:00Z"),
    updatedAt: new Date("2024-03-30T21:15:00Z"),
  },
  {
    id: "order-2",
    orderCode: "ORD-2024-002",
    restaurantId: "res-1",
    customerId: "cust-2",
    orderType: OrderType.dineIn,
    status: OrderStatus.completed,
    paymentStatus: PaymentStatus.completed,
    totalAmount: "2058000",
    discountAmount: "196000",
    taxAmount: "196000",
    serviceCharge: "98000",
    tipAmount: "0",
    deliveryFee: "0",
    finalAmount: "2058000",
    currency: "VND",
    deliveryRating: 4,
    notes: "Họp mặt công ty ABC",
    createdAt: new Date("2024-03-30T12:30:00Z"),
    updatedAt: new Date("2024-03-30T14:45:00Z"),
  },
  {
    id: "order-3",
    orderCode: "ORD-2024-003",
    restaurantId: "res-1",
    customerId: "cust-3",
    orderType: OrderType.delivery,
    status: OrderStatus.served,
    paymentStatus: PaymentStatus.completed,
    totalAmount: "327500",
    discountAmount: "0",
    taxAmount: "27500",
    serviceCharge: "0",
    tipAmount: "0",
    deliveryFee: "25000",
    finalAmount: "327500",
    currency: "VND",
    deliveryNotes: "789 Đường DEF, Quận 7, TP.HCM",
    deliveredAt: new Date("2024-03-29T19:05:00Z"),
    deliveryRating: 4,
    notes: "Giao hàng tận nơi",
    createdAt: new Date("2024-03-29T18:15:00Z"),
    updatedAt: new Date("2024-03-29T19:05:00Z"),
  },
  {
    id: "order-4",
    orderCode: "ORD-2024-004",
    restaurantId: "res-1",
    customerId: "cust-4",
    orderType: OrderType.takeaway,
    status: OrderStatus.completed,
    paymentStatus: PaymentStatus.completed,
    totalAmount: "355000",
    discountAmount: "35500",
    taxAmount: "35500",
    serviceCharge: "0",
    tipAmount: "0",
    deliveryFee: "0",
    finalAmount: "355000",
    currency: "VND",
    deliveryRating: 5,
    notes: "Khách quen",
    createdAt: new Date("2024-03-28T20:15:00Z"),
    updatedAt: new Date("2024-03-28T20:45:00Z"),
  },
  {
    id: "order-5",
    orderCode: "ORD-2024-005",
    restaurantId: "res-1",
    customerId: "cust-5",
    orderType: OrderType.dineIn,
    status: OrderStatus.completed,
    paymentStatus: PaymentStatus.completed,
    totalAmount: "546250",
    discountAmount: "0",
    taxAmount: "47500",
    serviceCharge: "23750",
    tipAmount: "0",
    deliveryFee: "0",
    finalAmount: "546250",
    currency: "VND",
    deliveryRating: 3,
    notes: "Lần đầu đến",
    createdAt: new Date("2024-03-27T19:30:00Z"),
    updatedAt: new Date("2024-03-27T21:15:00Z"),
  },
];

const mockOrderItems: OrderItem[] = [
  {
    id: "oi-1",
    orderId: "order-1",
    menuItemId: "menu-1",
    quantity: 2,
    unitPrice: "185000",
    totalPrice: "370000",
    cookingStatus: CookingStatus.served,
    createdAt: new Date("2024-03-30T19:50:00Z"),
    specialInstructions: "Ướp lạnh",
  },
  {
    id: "oi-2",
    orderId: "order-1",
    menuItemId: "menu-2",
    quantity: 1,
    unitPrice: "85000",
    totalPrice: "85000",
    cookingStatus: CookingStatus.served,
    createdAt: new Date("2024-03-30T19:50:00Z"),
  },
  {
    id: "oi-3",
    orderId: "order-1",
    menuItemId: "menu-3",
    quantity: 4,
    unitPrice: "35000",
    totalPrice: "140000",
    cookingStatus: CookingStatus.served,
    createdAt: new Date("2024-03-30T19:55:00Z"),
  },
  {
    id: "oi-4",
    orderId: "order-2",
    menuItemId: "menu-4",
    quantity: 8,
    unitPrice: "165000",
    totalPrice: "1320000",
    cookingStatus: CookingStatus.served,
    createdAt: new Date("2024-03-30T12:40:00Z"),
  },
  {
    id: "oi-5",
    orderId: "order-2",
    menuItemId: "menu-5",
    quantity: 8,
    unitPrice: "45000",
    totalPrice: "360000",
    cookingStatus: CookingStatus.served,
    createdAt: new Date("2024-03-30T12:42:00Z"),
  },
  {
    id: "oi-6",
    orderId: "order-2",
    menuItemId: "menu-6",
    quantity: 8,
    unitPrice: "35000",
    totalPrice: "280000",
    cookingStatus: CookingStatus.served,
    createdAt: new Date("2024-03-30T12:44:00Z"),
  },
  {
    id: "oi-7",
    orderId: "order-3",
    menuItemId: "menu-7",
    quantity: 2,
    unitPrice: "85000",
    totalPrice: "170000",
    cookingStatus: CookingStatus.served,
    createdAt: new Date("2024-03-29T18:20:00Z"),
  },
  {
    id: "oi-8",
    orderId: "order-3",
    menuItemId: "menu-8",
    quantity: 1,
    unitPrice: "75000",
    totalPrice: "75000",
    cookingStatus: CookingStatus.served,
    createdAt: new Date("2024-03-29T18:22:00Z"),
  },
  {
    id: "oi-9",
    orderId: "order-3",
    menuItemId: "menu-9",
    quantity: 2,
    unitPrice: "15000",
    totalPrice: "30000",
    cookingStatus: CookingStatus.served,
    createdAt: new Date("2024-03-29T18:25:00Z"),
  },
  {
    id: "oi-10",
    orderId: "order-4",
    menuItemId: "menu-10",
    quantity: 3,
    unitPrice: "65000",
    totalPrice: "195000",
    cookingStatus: CookingStatus.served,
    createdAt: new Date("2024-03-28T20:18:00Z"),
  },
  {
    id: "oi-11",
    orderId: "order-4",
    menuItemId: "menu-11",
    quantity: 1,
    unitPrice: "85000",
    totalPrice: "85000",
    cookingStatus: CookingStatus.served,
    createdAt: new Date("2024-03-28T20:20:00Z"),
  },
  {
    id: "oi-12",
    orderId: "order-4",
    menuItemId: "menu-12",
    quantity: 3,
    unitPrice: "25000",
    totalPrice: "75000",
    cookingStatus: CookingStatus.served,
    createdAt: new Date("2024-03-28T20:22:00Z"),
  },
  {
    id: "oi-13",
    orderId: "order-5",
    menuItemId: "menu-13",
    quantity: 1,
    unitPrice: "385000",
    totalPrice: "385000",
    cookingStatus: CookingStatus.served,
    createdAt: new Date("2024-03-27T19:35:00Z"),
  },
  {
    id: "oi-14",
    orderId: "order-5",
    menuItemId: "menu-14",
    quantity: 2,
    unitPrice: "45000",
    totalPrice: "90000",
    cookingStatus: CookingStatus.served,
    createdAt: new Date("2024-03-27T19:37:00Z"),
  },
];

const mockOrderStatusHistory: OrderStatusHistory[] = [
  { id: "oh-1", orderId: "order-1", status: OrderStatus.completed, createdAt: new Date("2024-03-30T21:15:00Z") },
  { id: "oh-2", orderId: "order-2", status: OrderStatus.completed, createdAt: new Date("2024-03-30T14:45:00Z") },
  { id: "oh-3", orderId: "order-3", status: OrderStatus.served, createdAt: new Date("2024-03-29T19:05:00Z") },
  { id: "oh-4", orderId: "order-4", status: OrderStatus.completed, createdAt: new Date("2024-03-28T20:45:00Z") },
  { id: "oh-5", orderId: "order-5", status: OrderStatus.completed, createdAt: new Date("2024-03-27T21:15:00Z") },
];

const mockPayments: Payment[] = [
  {
    id: "pay-1",
    orderId: "order-1",
    amount: "624750",
    currency: "VND",
    method: PaymentMethod.card,
    status: PaymentStatus.completed,
    createdAt: new Date("2024-03-30T19:50:00Z"),
    updatedAt: new Date("2024-03-30T21:10:00Z"),
  },
  {
    id: "pay-2",
    orderId: "order-2",
    amount: "2058000",
    currency: "VND",
    method: PaymentMethod.bankTransfer,
    status: PaymentStatus.completed,
    createdAt: new Date("2024-03-30T12:35:00Z"),
    updatedAt: new Date("2024-03-30T14:40:00Z"),
  },
  {
    id: "pay-3",
    orderId: "order-3",
    amount: "327500",
    currency: "VND",
    method: PaymentMethod.momo,
    status: PaymentStatus.completed,
    createdAt: new Date("2024-03-29T18:20:00Z"),
    updatedAt: new Date("2024-03-29T19:00:00Z"),
  },
  {
    id: "pay-4",
    orderId: "order-4",
    amount: "355000",
    currency: "VND",
    method: PaymentMethod.cash,
    status: PaymentStatus.completed,
    createdAt: new Date("2024-03-28T20:20:00Z"),
    updatedAt: new Date("2024-03-28T20:40:00Z"),
  },
  {
    id: "pay-5",
    orderId: "order-5",
    amount: "546250",
    currency: "VND",
    method: PaymentMethod.card,
    status: PaymentStatus.completed,
    createdAt: new Date("2024-03-27T19:40:00Z"),
    updatedAt: new Date("2024-03-27T21:10:00Z"),
  },
];

const mockTableAssignments = [
  { orderId: "order-1", tableNumber: "B05" },
  { orderId: "order-2", tableNumber: "VIP01" },
  { orderId: "order-5", tableNumber: "A04" },
];

const mockStaffAssignments = [
  { orderId: "order-1", staffId: "staff-1" },
  { orderId: "order-2", staffId: "staff-1" },
  { orderId: "order-3", staffId: "staff-2" },
  { orderId: "order-4", staffId: "staff-3" },
  { orderId: "order-5", staffId: "staff-2" },
];

export default function OrdersPage() {
  const [orders] = useState<Order[]>(mockOrders);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<"all" | OrderStatus>('all');
  const [selectedType, setSelectedType] = useState<"all" | OrderType>('all');
  const [selectedPayment, setSelectedPayment] = useState<"all" | PaymentMethod>('all');
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false);

  const customerById = new Map(mockCustomers.map((customer) => [customer.id, customer]));
  const staffById = new Map(mockStaff.map((staff) => [staff.id, staff]));
  const menuItemById = new Map(mockMenuItems.map((item) => [item.id, item]));
  const orderItemsByOrderId = mockOrderItems.reduce((acc, item) => {
    const existing = acc.get(item.orderId) || [];
    existing.push(item);
    acc.set(item.orderId, existing);
    return acc;
  }, new Map<string, OrderItem[]>());
  const paymentByOrderId = new Map(mockPayments.map((payment) => [payment.orderId, payment]));
  const tableByOrderId = new Map(mockTableAssignments.map((item) => [item.orderId, item.tableNumber]));
  const staffByOrderId = new Map(mockStaffAssignments.map((item) => [item.orderId, item.staffId]));

  const filteredOrders = orders.filter(order => {
    const customer = customerById.get(order.customerId);
    const matchesSearch = customer?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer?.phone.includes(searchTerm) ||
      order.orderCode.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = selectedStatus === 'all' || order.status === selectedStatus;
    const matchesType = selectedType === 'all' || order.orderType === selectedType;
    const matchesPayment = selectedPayment === 'all' || paymentByOrderId.get(order.id)?.method === selectedPayment;
    const matchesDate = selectedDate === '' || order.createdAt.toISOString().split('T')[0] === selectedDate;
    return matchesSearch && matchesStatus && matchesType && matchesPayment && matchesDate;
  });

  const getOrderStats = () => {
    const totalOrders = orders.length;
    const totalRevenue = orders.reduce((sum, order) => sum + Number(order.finalAmount), 0);
    const avgOrderValue = totalRevenue / totalOrders;
    const completedOrders = orders.filter(o => o.status === OrderStatus.completed).length;
    const pendingOrders = orders.filter(o => o.status === OrderStatus.pending || o.status === OrderStatus.preparing).length;
    const totalItemsSold = orders.reduce((sum, order) => {
      const items = orderItemsByOrderId.get(order.id) || [];
      return sum + items.reduce((itemSum, item) => itemSum + item.quantity, 0);
    }, 0);
    const avgRating = orders.filter(o => o.deliveryRating).length > 0
      ? orders.filter(o => o.deliveryRating).reduce((sum, o) => sum + (o.deliveryRating || 0), 0) / orders.filter(o => o.deliveryRating).length
      : 0;
    
    return { totalOrders, totalRevenue, avgOrderValue, completedOrders, pendingOrders, totalItemsSold, avgRating };
  };

  const formatVnd = (amount: number | string) => formatCurrencyCore({ value: amount });
  const formatDateValue = (date: Date | string) => formatDate({ date });
  const formatTimeValue = (date: Date | string) => formatTime({ date });
  const formatDateTimeValue = (date: Date | string) => formatDateTime({ date });

  const getPaymentMethodIconClass = (method: PaymentMethod) => {
    switch (method) {
      case PaymentMethod.cash:
        return "text-green-600";
      case PaymentMethod.card:
        return "text-blue-600";
      case PaymentMethod.bankTransfer:
        return "text-purple-600";
      case PaymentMethod.momo:
        return "text-orange-600";
      default:
        return "text-gray-600";
    }
  };

  const renderOrderTypeBadge = (type: Order['orderType']) => {
    const config = getOrderTypeDisplayConfig({ orderType: type });
    if (type === OrderType.delivery) {
      return <Badge className={config.color}><Truck className="w-3 h-3 mr-1" />{config.label}</Badge>;
    }
    return <Badge className={config.color}>{config.label}</Badge>;
  };

  const renderOrderStatusBadge = (status: Order['status']) => {
    const config = getOrderStatusDisplayConfig({ status });
    switch (status) {
      case OrderStatus.pending:
        return <Badge className={config.color}><Clock className="w-3 h-3 mr-1" />{config.label}</Badge>;
      case OrderStatus.confirmed:
      case OrderStatus.completed:
        return <Badge className={config.color}><CheckCircle className="w-3 h-3 mr-1" />{config.label}</Badge>;
      case OrderStatus.preparing:
        return <Badge className={config.color}><Timer className="w-3 h-3 mr-1" />{config.label}</Badge>;
      case OrderStatus.ready:
        return <Badge className={config.color}><Package className="w-3 h-3 mr-1" />{config.label}</Badge>;
      case OrderStatus.served:
        return <Badge className={config.color}><Truck className="w-3 h-3 mr-1" />{config.label}</Badge>;
      case OrderStatus.cancelled:
        return <Badge className={config.color}><XCircle className="w-3 h-3 mr-1" />{config.label}</Badge>;
      default:
        return <Badge className={config.color}>{config.label}</Badge>;
    }
  };

  const renderPaymentStatusBadge = (status: PaymentStatus) => {
    const config = getPaymentStatusDisplayConfig(status);
    switch (status) {
      case PaymentStatus.pending:
        return <Badge className={config.color}><Clock className="w-3 h-3 mr-1" />{config.label}</Badge>;
      case PaymentStatus.completed:
        return <Badge className={config.color}><CheckCircle className="w-3 h-3 mr-1" />{config.label}</Badge>;
      case PaymentStatus.refunded:
        return <Badge className={config.color}><ArrowDownRight className="w-3 h-3 mr-1" />{config.label}</Badge>;
      case PaymentStatus.processing:
        return <Badge className={config.color}><AlertTriangle className="w-3 h-3 mr-1" />{config.label}</Badge>;
      default:
        return <Badge className={config.color}>{config.label}</Badge>;
    }
  };

  const getOrderItems = (orderId: string) => orderItemsByOrderId.get(orderId) || [];
  const getCustomer = (order: Order) => customerById.get(order.customerId);
  const getPayment = (order: Order) => paymentByOrderId.get(order.id);
  const getTableNumber = (order: Order) => tableByOrderId.get(order.id);
  const getAssignedStaff = (order: Order) => {
    const staffId = staffByOrderId.get(order.id);
    return staffId ? staffById.get(staffId) : undefined;
  };

  const getPreparationMinutes = (order: Order) => {
    const history = mockOrderStatusHistory.filter((item) => item.orderId === order.id);
    const completedAt = history.find((item) => item.status === OrderStatus.completed)?.createdAt;
    if (!completedAt) {
      return Math.max(1, Math.round((order.updatedAt.getTime() - order.createdAt.getTime()) / 60000));
    }
    return Math.max(1, Math.round((completedAt.getTime() - order.createdAt.getTime()) / 60000));
  };

  const openDetailDialog = (order: Order) => {
    setSelectedOrder(order);
    setIsDetailDialogOpen(true);
  };

  const stats = getOrderStats();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Lịch sử đơn hàng</h1>
          <p className="text-muted-foreground">
            Theo dõi và quản lý tất cả đơn hàng của khách hàng
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Download className="mr-2 h-4 w-4" />
            Xuất báo cáo
          </Button>
          <Button variant="outline" size="sm">
            <RefreshCw className="mr-2 h-4 w-4" />
            Làm mới
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Tổng đơn hàng
            </CardTitle>
            <ShoppingBag className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalOrders}</div>
            <p className="text-xs text-muted-foreground">
              {stats.completedOrders} hoàn thành
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Tổng doanh thu
            </CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatVnd(stats.totalRevenue)}</div>
            <p className="text-xs text-muted-foreground">
              Từ tất cả đơn hàng
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Giá trị TB
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatVnd(stats.avgOrderValue)}</div>
            <p className="text-xs text-muted-foreground">
              Trung bình mỗi đơn
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Món đã bán
            </CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalItemsSold}</div>
            <p className="text-xs text-muted-foreground">
              Tổng số món
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Đánh giá TB
            </CardTitle>
            <Star className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.avgRating.toFixed(1)}/5</div>
            <div className="flex mt-1">
              {renderRatingStars(Math.round(stats.avgRating))}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Đang xử lý
            </CardTitle>
            <Activity className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{stats.pendingOrders}</div>
            <p className="text-xs text-muted-foreground">
              Cần xử lý
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Tỷ lệ hoàn thành
            </CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats.totalOrders > 0 ? ((stats.completedOrders / stats.totalOrders) * 100).toFixed(1) : 0}%
            </div>
            <p className="text-xs text-muted-foreground">
              Đơn hoàn thành
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5" />
            Danh sách đơn hàng
          </CardTitle>
          <CardDescription>
            Theo dõi và quản lý tất cả đơn hàng của khách hàng
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Tìm kiếm theo tên, SĐT, hoặc mã đơn..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8"
              />
            </div>
            <Input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-48"
            />
            <Select value={selectedStatus} onValueChange={(value) => setSelectedStatus(value as "all" | OrderStatus)}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Trạng thái" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả trạng thái</SelectItem>
                <SelectItem value={OrderStatus.pending}>Chờ xác nhận</SelectItem>
                <SelectItem value={OrderStatus.confirmed}>Đã xác nhận</SelectItem>
                <SelectItem value={OrderStatus.preparing}>Đang làm</SelectItem>
                <SelectItem value={OrderStatus.ready}>Sẵn sàng</SelectItem>
                <SelectItem value={OrderStatus.served}>Đã giao</SelectItem>
                <SelectItem value={OrderStatus.completed}>Hoàn thành</SelectItem>
                <SelectItem value={OrderStatus.cancelled}>Đã hủy</SelectItem>
              </SelectContent>
            </Select>
            <Select value={selectedType} onValueChange={(value) => setSelectedType(value as "all" | OrderType)}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Loại đơn" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả loại</SelectItem>
                <SelectItem value={OrderType.dineIn}>Tại chỗ</SelectItem>
                <SelectItem value={OrderType.takeaway}>Mang về</SelectItem>
                <SelectItem value={OrderType.delivery}>Giao hàng</SelectItem>
              </SelectContent>
            </Select>
            <Select value={selectedPayment} onValueChange={(value) => setSelectedPayment(value as "all" | PaymentMethod)}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Thanh toán" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả phương thức</SelectItem>
                <SelectItem value={PaymentMethod.cash}>Tiền mặt</SelectItem>
                <SelectItem value={PaymentMethod.card}>Thẻ</SelectItem>
                <SelectItem value={PaymentMethod.bankTransfer}>Chuyển khoản</SelectItem>
                <SelectItem value={PaymentMethod.momo}>Momo</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Khách hàng</TableHead>
                <TableHead>Mã đơn</TableHead>
                <TableHead>Ngày/Giờ</TableHead>
                <TableHead>Loại/Bàn</TableHead>
                <TableHead>Món ăn</TableHead>
                <TableHead>Thanh toán</TableHead>
                <TableHead>Trạng thái</TableHead>
                <TableHead>Đánh giá</TableHead>
                <TableHead>Tổng tiền</TableHead>
                <TableHead className="text-right">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredOrders.map((order) => {
                const customer = getCustomer(order);
                const items = getOrderItems(order.id);
                const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
                const itemNames = items
                  .map((item) => menuItemById.get(item.menuItemId)?.name)
                  .filter((name): name is string => Boolean(name));
                const tableNumber = getTableNumber(order);
                const payment = getPayment(order);
                const paymentMethod = payment?.method ?? PaymentMethod.cash;
                const paymentStatus = payment?.status ?? order.paymentStatus;
                const rating = order.deliveryRating;
                return (
                  <TableRow key={order.id}>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-3">
                        <Avatar>
                          <AvatarFallback>
                            {(customer?.name || 'Khách').split(' ').map(n => n.charAt(0)).join('')}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="font-semibold">{customer?.name || 'Khách hàng'}</div>
                          <div className="text-sm text-muted-foreground flex items-center gap-1">
                            <Phone className="w-3 h-3" />
                            {customer?.phone || 'Chưa cập nhật'}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="font-mono text-sm font-medium">{order.orderCode}</div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-muted-foreground" />
                          <span className="text-sm">{formatDateValue(order.createdAt)}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-muted-foreground" />
                          <span className="text-sm font-medium">{formatTimeValue(order.createdAt)}</span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        {renderOrderTypeBadge(order.orderType)}
                        {tableNumber && (
                          <div className="text-sm text-muted-foreground">
                            Bàn: {tableNumber}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="text-sm">
                          {items.length} món ({totalQuantity} phần)
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {itemNames.slice(0, 2).join(', ')}
                          {itemNames.length > 2 && '...'}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          {(() => {
                            const Icon = getPaymentMethodIcon({ paymentMethod });
                            return <Icon className={`w-4 h-4 ${getPaymentMethodIconClass(paymentMethod)}`} />;
                          })()}
                          <span className="text-sm capitalize">
                            {getPaymentMethodDisplayLabel({ paymentMethod })}
                          </span>
                        </div>
                        {renderPaymentStatusBadge(paymentStatus)}
                      </div>
                    </TableCell>
                    <TableCell>
                      {renderOrderStatusBadge(order.status)}
                    </TableCell>
                    <TableCell>
                      {rating ? (
                        <div className="space-y-1">
                          <div className="flex">
                            {renderRatingStars(rating)}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {rating}/5
                          </div>
                        </div>
                      ) : (
                        <span className="text-muted-foreground text-sm">Chưa đánh giá</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="font-semibold">{formatVnd(order.finalAmount)}</div>
                      </div>
                    </TableCell>
                    <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => openDetailDialog(order)}>
                          <Eye className="mr-2 h-4 w-4" />
                          Xem chi tiết
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Receipt className="mr-2 h-4 w-4" />
                          In hóa đơn
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <MessageSquare className="mr-2 h-4 w-4" />
                          Gửi phản hồi
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <FileText className="mr-2 h-4 w-4" />
                          Xuất báo cáo
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Dialog chi tiết đơn hàng */}
      <Dialog open={isDetailDialogOpen} onOpenChange={setIsDetailDialogOpen}>
        <DialogContent className="sm:max-w-[900px]">
          <DialogHeader>
            <DialogTitle>Chi tiết đơn hàng {selectedOrder?.orderCode}</DialogTitle>
            <DialogDescription>
              Thông tin chi tiết về đơn hàng của khách hàng
            </DialogDescription>
          </DialogHeader>
          {selectedOrder && (() => {
            const selectedCustomer = getCustomer(selectedOrder);
            const selectedItems = getOrderItems(selectedOrder.id);
            const selectedPayment = getPayment(selectedOrder);
            const tableNumber = getTableNumber(selectedOrder);
            const assignedStaff = getAssignedStaff(selectedOrder);
            const paymentMethod = selectedPayment?.method ?? PaymentMethod.cash;
            const paymentStatus = selectedPayment?.status ?? selectedOrder.paymentStatus;
            const prepMinutes = selectedOrder.estimatedTime ?? getPreparationMinutes(selectedOrder);
            return (
              <div className="grid gap-6 py-4 max-h-[600px] overflow-y-auto">
                {/* Thông tin khách hàng và đơn hàng */}
                <div className="grid grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Thông tin khách hàng</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex items-center gap-3">
                        <Avatar>
                          <AvatarFallback>
                            {(selectedCustomer?.name || 'Khách').split(' ').map(n => n.charAt(0)).join('')}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="font-semibold">{selectedCustomer?.name || 'Khách hàng'}</div>
                          <div className="text-sm text-muted-foreground">{selectedCustomer?.email || 'Chưa cập nhật'}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4 text-muted-foreground" />
                        <span>{selectedCustomer?.phone || 'Chưa cập nhật'}</span>
                      </div>
                      {selectedOrder.deliveryNotes && (
                        <div className="flex items-start gap-2">
                          <MapPin className="w-4 h-4 text-muted-foreground mt-1" />
                          <span className="text-sm">{selectedOrder.deliveryNotes}</span>
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Thông tin đơn hàng</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex justify-between">
                        <span>Mã đơn:</span>
                        <span className="font-mono font-medium">{selectedOrder.orderCode}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Ngày đặt:</span>
                        <span>{formatDateValue(selectedOrder.createdAt)} {formatTimeValue(selectedOrder.createdAt)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Loại đơn:</span>
                        {renderOrderTypeBadge(selectedOrder.orderType)}
                      </div>
                      {tableNumber && (
                        <div className="flex justify-between">
                          <span>Bàn:</span>
                          <span className="font-medium">{tableNumber}</span>
                        </div>
                      )}
                      <div className="flex justify-between">
                        <span>Nhân viên:</span>
                        <span>{assignedStaff?.name || 'Chưa phân công'}</span>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Danh sách món ăn */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Danh sách món ăn</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Món ăn</TableHead>
                          <TableHead>Số lượng</TableHead>
                          <TableHead>Đơn giá</TableHead>
                          <TableHead>Thành tiền</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {selectedItems.map((item) => (
                          <TableRow key={item.id}>
                            <TableCell>
                              <div>
                                <div className="font-medium">{menuItemById.get(item.menuItemId)?.name || 'Món ăn'}</div>
                                {item.specialInstructions && (
                                  <div className="text-sm text-muted-foreground">
                                    Ghi chú: {item.specialInstructions}
                                  </div>
                                )}
                              </div>
                            </TableCell>
                            <TableCell>{item.quantity}</TableCell>
                            <TableCell>{formatVnd(item.unitPrice)}</TableCell>
                            <TableCell className="font-medium">{formatVnd(item.totalPrice)}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>

                {/* Thông tin thanh toán và trạng thái */}
                <div className="grid grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Thanh toán</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex justify-between">
                        <span>Tạm tính:</span>
                        <span>{formatVnd(selectedOrder.totalAmount)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Thuế:</span>
                        <span>{formatVnd(selectedOrder.taxAmount)}</span>
                      </div>
                      {Number(selectedOrder.serviceCharge) > 0 && (
                        <div className="flex justify-between">
                          <span>Phí phục vụ:</span>
                          <span>{formatVnd(selectedOrder.serviceCharge)}</span>
                        </div>
                      )}
                      {Number(selectedOrder.deliveryFee) > 0 && (
                        <div className="flex justify-between">
                          <span>Phí giao hàng:</span>
                          <span>{formatVnd(selectedOrder.deliveryFee)}</span>
                        </div>
                      )}
                      {Number(selectedOrder.discountAmount) > 0 && (
                        <div className="flex justify-between text-green-600">
                          <span>Giảm giá:</span>
                          <span>-{formatVnd(selectedOrder.discountAmount)}</span>
                        </div>
                      )}
                      <div className="border-t pt-3">
                        <div className="flex justify-between font-semibold text-lg">
                          <span>Tổng cộng:</span>
                          <span>{formatVnd(selectedOrder.finalAmount)}</span>
                        </div>
                      </div>
                      <div className="flex justify-between">
                        <span>Phương thức:</span>
                        <div className="flex items-center gap-2">
                          {(() => {
                            const Icon = getPaymentMethodIcon({ paymentMethod });
                            return <Icon className={`w-4 h-4 ${getPaymentMethodIconClass(paymentMethod)}`} />;
                          })()}
                          <span>
                            {getPaymentMethodDisplayLabel({ paymentMethod })}
                          </span>
                        </div>
                      </div>
                      <div className="flex justify-between">
                        <span>Trạng thái:</span>
                        {renderPaymentStatusBadge(paymentStatus)}
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Trạng thái & Đánh giá</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex justify-between">
                        <span>Trạng thái đơn:</span>
                        {renderOrderStatusBadge(selectedOrder.status)}
                      </div>
                      <div className="flex justify-between">
                        <span>Thời gian làm:</span>
                        <span>{prepMinutes} phút</span>
                      </div>
                      {selectedOrder.deliveredAt && (
                        <div className="flex justify-between">
                          <span>Giao lúc:</span>
                          <span>{formatDateTimeValue(selectedOrder.deliveredAt)}</span>
                        </div>
                      )}
                      {selectedOrder.deliveryRating && (
                        <div>
                          <div className="flex justify-between">
                            <span>Đánh giá:</span>
                            <div className="flex items-center gap-2">
                              <div className="flex">
                                {renderRatingStars(selectedOrder.deliveryRating)}
                              </div>
                              <span>{selectedOrder.deliveryRating}/5</span>
                            </div>
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>

                {/* Ghi chú */}
                {selectedOrder.notes && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Ghi chú</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm">{selectedOrder.notes}</p>
                    </CardContent>
                  </Card>
                )}
              </div>
            );
          })()}
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsDetailDialogOpen(false)}>
              Đóng
            </Button>
            <Button>
              <Receipt className="mr-2 h-4 w-4" />
              In hóa đơn
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
