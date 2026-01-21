"use client"

import { useState, useMemo } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { DataTable } from "@/components/element/data-table"
import { ColumnDef } from "@tanstack/react-table"
import { MoreHorizontal, Eye, Download, Search, Calendar, TrendingUp, TrendingDown, DollarSign, Package, Star, Printer, RefreshCw } from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Checkbox } from "@/components/ui/checkbox"
import { DatePickerWithRange } from "@/components/date-range-picker"
import { addDays } from "date-fns"
import { DateRange } from "react-day-picker"
import { CookingStatus, Order, OrderItem, OrderStatus, OrderType, PaymentMethod, PaymentStatus } from "@/lib/interfaces"

// Types
type OrderItemRow = OrderItem & {
  name: string
  category: string
  notes?: string
}

type OrderRow = Order & {
  orderNumber: string
  customerName?: string
  customerPhone?: string
  tableNumber?: string
  orderDate: string
  completedDate?: string
  totalItems: number
  subtotal: number
  discount: number
  tax: number
  total: number
  paymentMethod: PaymentMethod
  paymentMethodLabel?: string
  rating?: number
  feedback?: string
  items: OrderItemRow[]
  assignedStaff?: string
  refundAmount?: number
  refundReason?: string
  orderChannel?: "online"
}

type StatusFilter = OrderStatus | "refunded" | "all"
type OrderTypeFilter = OrderType | "online" | "all"
type PaymentMethodFilter = PaymentMethod | "all"

// Mock data
const mockOrderHistory: OrderRow[] = [
  {
    id: "1",
    orderNumber: "ORD-2024-001",
    orderCode: "ORD-2024-001",
    restaurantId: "rest-001",
    customerId: "cust-001",
    customerName: "Nguyễn Văn Nam",
    customerPhone: "0123456789",
    tableNumber: "A01",
    orderType: OrderType.dineIn,
    status: OrderStatus.completed,
    orderDate: "2024-01-20T17:30:00Z",
    completedDate: "2024-01-20T18:45:00Z",
    totalItems: 3,
    subtotal: 485000,
    discount: 0,
    tax: 48500,
    total: 533500,
    totalAmount: "485000",
    discountAmount: "0",
    taxAmount: "48500",
    serviceCharge: "0",
    tipAmount: "0",
    deliveryFee: "0",
    finalAmount: "533500",
    currency: "VND",
    paymentMethod: PaymentMethod.cash,
    paymentStatus: PaymentStatus.completed,
    notes: "Khách hàng hài lòng",
    rating: 5,
    feedback: "Món ăn ngon, phục vụ tốt",
    assignedStaff: "Nguyễn Văn A",
    createdAt: new Date("2024-01-20T17:30:00Z"),
    updatedAt: new Date("2024-01-20T18:45:00Z"),
    items: [
      {
        id: "1",
        orderId: "1",
        menuItemId: "menu-1",
        name: "Bò bít tết",
        category: "Món chính",
        quantity: 1,
        unitPrice: "280000",
        totalPrice: "280000",
        cookingStatus: CookingStatus.served,
        createdAt: new Date("2024-01-20T17:30:00Z"),
        notes: "Tái"
      },
      {
        id: "2",
        orderId: "1",
        menuItemId: "menu-2",
        name: "Salad Caesar",
        category: "Khai vị",
        quantity: 1,
        unitPrice: "120000",
        totalPrice: "120000",
        cookingStatus: CookingStatus.served,
        createdAt: new Date("2024-01-20T17:30:00Z")
      },
      {
        id: "3",
        orderId: "1",
        menuItemId: "menu-3",
        name: "Nước cam",
        category: "Đồ uống",
        quantity: 2,
        unitPrice: "42500",
        totalPrice: "85000",
        cookingStatus: CookingStatus.served,
        createdAt: new Date("2024-01-20T17:30:00Z")
      }
    ]
  },
  {
    id: "2",
    orderNumber: "ORD-2024-002",
    orderCode: "ORD-2024-002",
    restaurantId: "rest-001",
    customerId: "cust-002",
    customerName: "Trần Thị Lan",
    customerPhone: "0987654321",
    orderType: OrderType.takeaway,
    status: OrderStatus.completed,
    orderDate: "2024-01-20T18:15:00Z",
    completedDate: "2024-01-20T18:30:00Z",
    totalItems: 2,
    subtotal: 340000,
    discount: 34000,
    tax: 30600,
    total: 336600,
    totalAmount: "340000",
    discountAmount: "34000",
    taxAmount: "30600",
    serviceCharge: "0",
    tipAmount: "0",
    deliveryFee: "0",
    finalAmount: "336600",
    currency: "VND",
    paymentMethod: PaymentMethod.card,
    paymentStatus: PaymentStatus.completed,
    notes: "Khách VIP - giảm 10%",
    rating: 4,
    feedback: "Nhanh gọn, tiện lợi",
    assignedStaff: "Trần Thị B",
    createdAt: new Date("2024-01-20T18:15:00Z"),
    updatedAt: new Date("2024-01-20T18:30:00Z"),
    items: [
      {
        id: "4",
        orderId: "2",
        menuItemId: "menu-4",
        name: "Phở bò đặc biệt",
        category: "Món chính",
        quantity: 2,
        unitPrice: "85000",
        totalPrice: "170000",
        cookingStatus: CookingStatus.served,
        createdAt: new Date("2024-01-20T18:15:00Z")
      },
      {
        id: "5",
        orderId: "2",
        menuItemId: "menu-5",
        name: "Chả cá Lả Vọng",
        category: "Món chính",
        quantity: 1,
        unitPrice: "170000",
        totalPrice: "170000",
        cookingStatus: CookingStatus.served,
        createdAt: new Date("2024-01-20T18:15:00Z")
      }
    ]
  },
  {
    id: "3",
    orderNumber: "ORD-2024-003",
    orderCode: "ORD-2024-003",
    restaurantId: "rest-001",
    customerId: "cust-003",
    customerName: "Lê Văn Hùng",
    customerPhone: "0369852147",
    orderType: OrderType.delivery,
    status: OrderStatus.completed,
    orderDate: "2024-01-19T19:45:00Z",
    completedDate: "2024-01-19T21:15:00Z",
    totalItems: 4,
    subtotal: 680000,
    discount: 0,
    tax: 68000,
    total: 748000,
    totalAmount: "680000",
    discountAmount: "0",
    taxAmount: "68000",
    serviceCharge: "0",
    tipAmount: "0",
    deliveryFee: "0",
    finalAmount: "748000",
    currency: "VND",
    paymentMethod: PaymentMethod.momo,
    paymentStatus: PaymentStatus.completed,
    notes: "Giao đến 123 Đường ABC, Quận 1",
    rating: 4,
    feedback: "Đồ ăn còn nóng khi giao",
    assignedStaff: "Lê Văn C",
    createdAt: new Date("2024-01-19T19:45:00Z"),
    updatedAt: new Date("2024-01-19T21:15:00Z"),
    items: [
      {
        id: "6",
        orderId: "3",
        menuItemId: "menu-6",
        name: "Lẩu Thái hải sản",
        category: "Lẩu",
        quantity: 1,
        unitPrice: "450000",
        totalPrice: "450000",
        cookingStatus: CookingStatus.served,
        createdAt: new Date("2024-01-19T19:45:00Z")
      },
      {
        id: "7",
        orderId: "3",
        menuItemId: "menu-7",
        name: "Bánh tráng nướng",
        category: "Khai vị",
        quantity: 2,
        unitPrice: "65000",
        totalPrice: "130000",
        cookingStatus: CookingStatus.served,
        createdAt: new Date("2024-01-19T19:45:00Z")
      },
      {
        id: "8",
        orderId: "3",
        menuItemId: "menu-8",
        name: "Trà đá",
        category: "Đồ uống",
        quantity: 4,
        unitPrice: "25000",
        totalPrice: "100000",
        cookingStatus: CookingStatus.served,
        createdAt: new Date("2024-01-19T19:45:00Z")
      }
    ]
  },
  {
    id: "4",
    orderNumber: "ORD-2024-004",
    orderCode: "ORD-2024-004",
    restaurantId: "rest-001",
    customerId: "cust-004",
    customerName: "Hoàng Thị Mai",
    customerPhone: "0258741963",
    tableNumber: "B05",
    orderType: OrderType.dineIn,
    status: OrderStatus.cancelled,
    orderDate: "2024-01-19T16:20:00Z",
    totalItems: 2,
    subtotal: 350000,
    discount: 0,
    tax: 35000,
    total: 385000,
    totalAmount: "350000",
    discountAmount: "0",
    taxAmount: "35000",
    serviceCharge: "0",
    tipAmount: "0",
    deliveryFee: "0",
    finalAmount: "385000",
    currency: "VND",
    paymentMethod: PaymentMethod.cash,
    paymentMethodLabel: "Chưa thanh toán",
    paymentStatus: PaymentStatus.cancelled,
    notes: "Khách hủy do chờ quá lâu",
    assignedStaff: "Phạm Thị D",
    createdAt: new Date("2024-01-19T16:20:00Z"),
    updatedAt: new Date("2024-01-19T16:20:00Z"),
    items: [
      {
        id: "9",
        orderId: "4",
        menuItemId: "menu-9",
        name: "Cơm niêu Singapore",
        category: "Cơm",
        quantity: 1,
        unitPrice: "180000",
        totalPrice: "180000",
        cookingStatus: CookingStatus.served,
        createdAt: new Date("2024-01-19T16:20:00Z")
      },
      {
        id: "10",
        orderId: "4",
        menuItemId: "menu-10",
        name: "Canh chua cá basa",
        category: "Canh",
        quantity: 1,
        unitPrice: "120000",
        totalPrice: "120000",
        cookingStatus: CookingStatus.served,
        createdAt: new Date("2024-01-19T16:20:00Z")
      }
    ]
  },
  {
    id: "5",
    orderNumber: "ORD-2024-005",
    orderCode: "ORD-2024-005",
    restaurantId: "rest-001",
    customerId: "cust-005",
    customerName: "Đinh Văn Quốc",
    customerPhone: "0741852963",
    orderType: OrderType.delivery,
    orderChannel: "online",
    status: OrderStatus.completed,
    orderDate: "2024-01-18T20:30:00Z",
    totalItems: 3,
    subtotal: 560000,
    discount: 50000,
    tax: 51000,
    total: 561000,
    totalAmount: "560000",
    discountAmount: "50000",
    taxAmount: "51000",
    serviceCharge: "0",
    tipAmount: "0",
    deliveryFee: "0",
    finalAmount: "561000",
    currency: "VND",
    paymentMethod: PaymentMethod.zalopay,
    paymentStatus: PaymentStatus.refunded,
    refundAmount: 561000,
    refundReason: "Món ăn không đúng yêu cầu",
    notes: "Khách yêu cầu hoàn tiền",
    rating: 2,
    feedback: "Không hài lòng về chất lượng",
    assignedStaff: "Vũ Thị E",
    createdAt: new Date("2024-01-18T20:30:00Z"),
    updatedAt: new Date("2024-01-18T20:30:00Z"),
    items: [
      {
        id: "11",
        orderId: "5",
        menuItemId: "menu-11",
        name: "Pizza hải sản",
        category: "Pizza",
        quantity: 1,
        unitPrice: "320000",
        totalPrice: "320000",
        cookingStatus: CookingStatus.served,
        createdAt: new Date("2024-01-18T20:30:00Z")
      },
      {
        id: "12",
        orderId: "5",
        menuItemId: "menu-12",
        name: "Gà rán giòn",
        category: "Món chính",
        quantity: 1,
        unitPrice: "150000",
        totalPrice: "150000",
        cookingStatus: CookingStatus.served,
        createdAt: new Date("2024-01-18T20:30:00Z")
      },
      {
        id: "13",
        orderId: "5",
        menuItemId: "menu-13",
        name: "Coca Cola",
        category: "Đồ uống",
        quantity: 2,
        unitPrice: "45000",
        totalPrice: "90000",
        cookingStatus: CookingStatus.served,
        createdAt: new Date("2024-01-18T20:30:00Z")
      }
    ]
  }
]

// Status configuration
const statusConfig: Record<OrderStatus, { label: string; color: string }> = {
  [OrderStatus.completed]: { label: "Hoàn thành", color: "bg-green-500" },
  [OrderStatus.cancelled]: { label: "Đã hủy", color: "bg-red-500" },
  [OrderStatus.confirmed]: { label: "Đã xác nhận", color: "bg-blue-500" },
  [OrderStatus.pending]: { label: "Chờ xác nhận", color: "bg-yellow-500" },
  [OrderStatus.preparing]: { label: "Đang chuẩn bị", color: "bg-purple-500" },
  [OrderStatus.ready]: { label: "Sẵn sàng", color: "bg-indigo-500" },
  [OrderStatus.served]: { label: "Đã phục vụ", color: "bg-teal-500" }
}

const refundStatusConfig = { label: "Đã hoàn tiền", color: "bg-orange-500" }

const orderTypeConfig: Record<OrderType, { label: string; color: string }> = {
  [OrderType.dineIn]: { label: "Tại chỗ", color: "bg-blue-500" },
  [OrderType.takeaway]: { label: "Mang về", color: "bg-green-500" },
  [OrderType.delivery]: { label: "Giao hàng", color: "bg-purple-500" }
}

const orderChannelConfig = {
  online: { label: "Online", color: "bg-orange-500" }
}

const paymentStatusConfig: Record<PaymentStatus, { label: string; color: string }> = {
  [PaymentStatus.pending]: { label: "Chờ thanh toán", color: "bg-yellow-500" },
  [PaymentStatus.processing]: { label: "Đang xử lý", color: "bg-orange-500" },
  [PaymentStatus.completed]: { label: "Đã thanh toán", color: "bg-green-500" },
  [PaymentStatus.refunded]: { label: "Đã hoàn tiền", color: "bg-red-500" },
  [PaymentStatus.failed]: { label: "Thất bại", color: "bg-gray-500" },
  [PaymentStatus.cancelled]: { label: "Đã hủy", color: "bg-gray-400" }
}

const paymentMethodLabels: Record<PaymentMethod, string> = {
  [PaymentMethod.cash]: "Tiền mặt",
  [PaymentMethod.card]: "Thẻ tín dụng",
  [PaymentMethod.bankTransfer]: "Banking",
  [PaymentMethod.momo]: "Momo",
  [PaymentMethod.zalopay]: "ZaloPay",
  [PaymentMethod.viettelpay]: "ViettelPay",
  [PaymentMethod.vnpay]: "VNPay",
  [PaymentMethod.shopeepay]: "ShopeePay",
  [PaymentMethod.paypal]: "PayPal"
}

const getOrderTypeDisplay = (order: OrderRow) => {
  if (order.orderChannel === "online") {
    return orderChannelConfig.online
  }
  return orderTypeConfig[order.orderType]
}

const getOrderStatusDisplay = (order: OrderRow) => {
  if (order.paymentStatus === PaymentStatus.refunded) {
    return refundStatusConfig
  }
  return statusConfig[order.status]
}

const getPaymentMethodLabel = (order: OrderRow) =>
  order.paymentMethodLabel || paymentMethodLabels[order.paymentMethod]

export default function OrderHistoryPage() {
  const [orders, setOrders] = useState<OrderRow[]>(mockOrderHistory)
  const [selectedOrder, setSelectedOrder] = useState<OrderRow | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all")
  const [orderTypeFilter, setOrderTypeFilter] = useState<OrderTypeFilter>("all")
  const [paymentMethodFilter, setPaymentMethodFilter] = useState<PaymentMethodFilter>("all")
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: addDays(new Date(), -30),
    to: new Date()
  })

  // Calculations
  const totalOrders = orders.length
  const completedOrders = orders.filter(order => order.status === OrderStatus.completed).length
  const totalRevenue = orders.filter(order => order.paymentStatus === PaymentStatus.completed)
    .reduce((sum, order) => sum + order.total, 0)
  const avgRating = orders.filter(order => order.rating)
    .reduce((sum, order) => sum + (order.rating || 0), 0) / 
    Math.max(orders.filter(order => order.rating).length, 1)

  // Filtered orders
  const filteredOrders = useMemo(() => {
    return orders.filter(order => {
      const matchesSearch = order.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           order.customerName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           order.customerPhone?.includes(searchQuery) ||
                           order.tableNumber?.toLowerCase().includes(searchQuery.toLowerCase())
      const matchesStatus = statusFilter === "all" || (
        statusFilter === "refunded"
          ? order.paymentStatus === PaymentStatus.refunded
          : order.status === statusFilter
      )
      const matchesOrderType = orderTypeFilter === "all" || (
        orderTypeFilter === "online"
          ? order.orderChannel === "online"
          : order.orderType === orderTypeFilter
      )
      const matchesPaymentMethod = paymentMethodFilter === "all" || order.paymentMethod === paymentMethodFilter
      
      let matchesDate = true
      if (dateRange?.from && dateRange?.to) {
        const orderDate = new Date(order.orderDate)
        matchesDate = orderDate >= dateRange.from && orderDate <= dateRange.to
      }
      
      return matchesSearch && matchesStatus && matchesOrderType && matchesPaymentMethod && matchesDate
    })
  }, [orders, searchQuery, statusFilter, orderTypeFilter, paymentMethodFilter, dateRange])

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`h-4 w-4 ${
          i < Math.floor(rating) 
            ? "fill-yellow-400 text-yellow-400" 
            : "text-gray-300"
        }`}
      />
    ))
  }

  const exportToCSV = () => {
    const csvData = filteredOrders.map(order => ({
      "Số đơn hàng": order.orderNumber,
      "Khách hàng": order.customerName || "Khách vãng lai",
      "Loại đơn": getOrderTypeDisplay(order).label,
      "Trạng thái": getOrderStatusDisplay(order).label,
      "Ngày đặt": new Date(order.orderDate).toLocaleDateString('vi-VN'),
      "Tổng tiền": order.total,
      "Phương thức thanh toán": getPaymentMethodLabel(order),
      "Đánh giá": order.rating || "Chưa đánh giá"
    }))
    
    // Simplified CSV export (in real app, use proper CSV library)
    console.log("Xuất CSV:", csvData)
  }

  const columns: ColumnDef<OrderRow>[] = [
    {
      id: "select",
      header: ({ table }) => (
        <Checkbox
          className="w-[18px] h-[18px] ml-2"
          checked={
            table.getIsAllPageRowsSelected() ||
            (table.getIsSomePageRowsSelected() && "indeterminate")
          }
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Select all"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          className="w-[18px] h-[18px] ml-2"
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label="Select row"
        />
      ),
      enableSorting: false,
      enableHiding: false,
      // enableResizing: false,
      size: 50,
    },
    {
      accessorKey: "orderNumber",
      header: "Số đơn hàng",
      cell: ({ row }) => {
        const order = row.original
        return (
          <div>
            <div className="font-medium">{order.orderNumber}</div>
            <div className="text-sm text-muted-foreground">
              {order.tableNumber ? `Bàn ${order.tableNumber}` : getOrderTypeDisplay(order).label}
            </div>
          </div>
        )
      },
    },
    {
      accessorKey: "customerName",
      header: "Khách hàng",
      cell: ({ row }) => {
        const order = row.original
        return (
          <div>
            <div className="font-medium">{order.customerName || "Khách vãng lai"}</div>
            {order.customerPhone && (
              <div className="text-sm text-muted-foreground">{order.customerPhone}</div>
            )}
          </div>
        )
      },
    },
    {
      accessorKey: "orderType",
      header: "Loại đơn",
      cell: ({ row }) => {
        const config = getOrderTypeDisplay(row.original)
        return (
          <Badge className={`${config.color} text-white`}>
            {config.label}
          </Badge>
        )
      },
    },
    {
      accessorKey: "orderDate",
      header: "Ngày đặt",
      cell: ({ row }) => {
        const orderDate = new Date(row.getValue("orderDate"))
        return (
          <div className="text-sm">
            <div>{orderDate.toLocaleDateString('vi-VN')}</div>
            <div className="text-muted-foreground">
              {orderDate.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
            </div>
          </div>
        )
      },
    },
    {
      accessorKey: "status",
      header: "Trạng thái",
      cell: ({ row }) => {
        const config = getOrderStatusDisplay(row.original)
        return (
          <Badge className={`${config.color} text-white`}>
            {config.label}
          </Badge>
        )
      },
    },
    {
      accessorKey: "total",
      header: "Tổng tiền",
      cell: ({ row }) => {
        const order = row.original
        return (
          <div className="space-y-1">
            <div className="font-medium text-right">
              {new Intl.NumberFormat('vi-VN', {
                style: 'currency',
                currency: 'VND'
              }).format(order.total)}
            </div>
            <Badge
              variant="outline"
              className={paymentStatusConfig[order.paymentStatus].color + " text-white"}
            >
              {paymentStatusConfig[order.paymentStatus].label}
            </Badge>
          </div>
        )
      },
    },
    {
      accessorKey: "paymentMethod",
      header: "Thanh toán",
      cell: ({ row }) => (
        <div className="text-sm">{getPaymentMethodLabel(row.original)}</div>
      ),
    },
    {
      accessorKey: "rating",
      header: "Đánh giá",
      cell: ({ row }) => {
        const order = row.original
        if (!order.rating) {
          return <span className="text-muted-foreground text-sm">Chưa đánh giá</span>
        }
        return (
          <div className="space-y-1">
            <div className="flex items-center space-x-1">
              {renderStars(order.rating)}
            </div>
            <div className="text-sm text-muted-foreground">
              {order.rating.toFixed(1)}/5.0
            </div>
          </div>
        )
      },
    },
    {
      id: "actions",
      cell: ({ row }) => {
        const order = row.original
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Mở menu</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setSelectedOrder(order)}>
                <Eye className="mr-2 h-4 w-4" />
                Xem chi tiết
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Printer className="mr-2 h-4 w-4" />
                In hóa đơn
              </DropdownMenuItem>
              {order.status === OrderStatus.completed && order.paymentStatus === PaymentStatus.completed && (
                <DropdownMenuItem className="text-red-600">
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Hoàn tiền
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        )
      },
    },
  ]

  const itemColumns: ColumnDef<OrderItemRow>[] = [
    {
      accessorKey: "name",
      header: "Món ăn",
      cell: ({ row }) => {
        const item = row.original
        return (
          <div>
            <div className="font-medium">{item.name}</div>
            <div className="text-sm text-muted-foreground">{item.category}</div>
            {item.notes && (
              <div className="text-xs text-orange-600 mt-1">Ghi chú: {item.notes}</div>
            )}
          </div>
        )
      },
    },
    {
      accessorKey: "quantity",
      header: "SL",
      cell: ({ row }) => (
        <div className="text-center font-medium">{row.getValue("quantity")}</div>
      ),
    },
    {
      accessorKey: "unitPrice",
      header: "Đơn giá",
      cell: ({ row }) => (
        <div className="text-right">
          {new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND'
          }).format(row.getValue("unitPrice"))}
        </div>
      ),
    },
    {
      accessorKey: "totalPrice",
      header: "Thành tiền",
      cell: ({ row }) => (
        <div className="text-right font-medium">
          {new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND'
          }).format(row.getValue("totalPrice"))}
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Lịch sử đơn hàng</h1>
          <p className="text-muted-foreground">
            Xem lại lịch sử và thống kê đơn hàng
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" size="sm" onClick={exportToCSV}>
            <Download className="mr-2 h-4 w-4" />
            Xuất Excel
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tổng đơn hàng</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalOrders}</div>
            <p className="text-xs text-muted-foreground">
              Đơn hàng trong khoảng thời gian
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Hoàn thành</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{completedOrders}</div>
            <p className="text-xs text-muted-foreground">
              Tỷ lệ: {((completedOrders / totalOrders) * 100).toFixed(1)}%
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Doanh thu</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {new Intl.NumberFormat('vi-VN', {
                style: 'currency',
                currency: 'VND',
                notation: 'compact'
              }).format(totalRevenue)}
            </div>
            <p className="text-xs text-muted-foreground">
              Doanh thu thực tế
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Đánh giá TB</CardTitle>
            <Star className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{avgRating.toFixed(1)}</div>
            <p className="text-xs text-muted-foreground">
              Điểm đánh giá / 5.0
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Bộ lọc và tìm kiếm</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex flex-col space-y-4 md:flex-row md:space-y-0 md:space-x-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Tìm kiếm theo số đơn, khách hàng, bàn..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-8"
                  />
                </div>
              </div>
              <DatePickerWithRange
                date={dateRange}
                onDateChange={setDateRange}
              />
            </div>
            
            <div className="flex flex-col space-y-4 md:flex-row md:space-y-0 md:space-x-4">
              <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value as StatusFilter)}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Trạng thái" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tất cả trạng thái</SelectItem>
                  <SelectItem value={OrderStatus.completed}>Hoàn thành</SelectItem>
                  <SelectItem value={OrderStatus.cancelled}>Đã hủy</SelectItem>
                  <SelectItem value="refunded">Đã hoàn tiền</SelectItem>
                </SelectContent>
              </Select>
              
              <Select value={orderTypeFilter} onValueChange={(value) => setOrderTypeFilter(value as OrderTypeFilter)}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Loại đơn" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tất cả loại</SelectItem>
                  <SelectItem value={OrderType.dineIn}>Tại chỗ</SelectItem>
                  <SelectItem value={OrderType.takeaway}>Mang về</SelectItem>
                  <SelectItem value={OrderType.delivery}>Giao hàng</SelectItem>
                  <SelectItem value="online">Online</SelectItem>
                </SelectContent>
              </Select>
              
              <Select
                value={paymentMethodFilter}
                onValueChange={(value) => setPaymentMethodFilter(value as PaymentMethodFilter)}
              >
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Thanh toán" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tất cả phương thức</SelectItem>
                  <SelectItem value={PaymentMethod.cash}>Tiền mặt</SelectItem>
                  <SelectItem value={PaymentMethod.card}>Thẻ tín dụng</SelectItem>
                  <SelectItem value={PaymentMethod.momo}>Momo</SelectItem>
                  <SelectItem value={PaymentMethod.zalopay}>ZaloPay</SelectItem>
                  <SelectItem value={PaymentMethod.bankTransfer}>Banking</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Data Table */}
      <Card>
        <CardHeader>
          <CardTitle>Lịch sử đơn hàng</CardTitle>
          <CardDescription>
            Hiển thị {filteredOrders.length} đơn hàng
          </CardDescription>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={columns as ColumnDef<unknown, unknown>[]}
            data={filteredOrders}
            searchKey="orderNumber"
          />
        </CardContent>
      </Card>

      {/* Order Details Dialog */}
      <Dialog open={!!selectedOrder} onOpenChange={() => setSelectedOrder(null)}>
        <DialogContent className="max-w-6xl">
          <DialogHeader>
            <DialogTitle>Chi tiết đơn hàng - {selectedOrder?.orderNumber}</DialogTitle>
            <DialogDescription>
              Thông tin chi tiết đơn hàng đã hoàn thành
            </DialogDescription>
          </DialogHeader>
          
          {selectedOrder && (
            <div className="space-y-6">
              {/* Order Info */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <strong>Khách hàng:</strong> {selectedOrder.customerName || "Khách vãng lai"}
                </div>
                <div>
                  <strong>Loại đơn:</strong> {getOrderTypeDisplay(selectedOrder).label}
                </div>
                <div>
                  <strong>Ngày đặt:</strong> {new Date(selectedOrder.orderDate).toLocaleString('vi-VN')}
                </div>
                <div>
                  <strong>Phụ trách:</strong> {selectedOrder.assignedStaff || "Không có"}
                </div>
              </div>

              {/* Rating & Feedback */}
              {selectedOrder.rating && (
                <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <strong>Đánh giá khách hàng:</strong>
                    <div className="flex items-center space-x-1">
                      {renderStars(selectedOrder.rating)}
                      <span className="ml-2 font-medium">{selectedOrder.rating}/5</span>
                    </div>
                  </div>
                  {selectedOrder.feedback && (
                    <p className="text-sm italic">"{selectedOrder.feedback}"</p>
                  )}
                </div>
              )}

              {/* Refund Info */}
              {selectedOrder.paymentStatus === PaymentStatus.refunded && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                  <strong>Thông tin hoàn tiền:</strong>
                  <div className="mt-2 space-y-1 text-sm">
                    <div>Số tiền hoàn: {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(selectedOrder.refundAmount || selectedOrder.total)}</div>
                    <div>Lý do: {selectedOrder.refundReason}</div>
                  </div>
                </div>
              )}

              {selectedOrder.notes && (
                <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <strong>Ghi chú:</strong> {selectedOrder.notes}
                </div>
              )}
              
              {/* Items Table */}
              <div>
                <h3 className="text-lg font-semibold mb-3">Chi tiết món ăn</h3>
                <DataTable
                  columns={itemColumns as ColumnDef<unknown, unknown>[]}
                  data={selectedOrder.items}
                  searchKey="name"
                />
              </div>

              {/* Order Summary */}
              <div className="border-t pt-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div></div>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Tạm tính:</span>
                      <span>{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(selectedOrder.subtotal)}</span>
                    </div>
                    {selectedOrder.discount > 0 && (
                      <div className="flex justify-between text-red-600">
                        <span>Giảm giá:</span>
                        <span>-{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(selectedOrder.discount)}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span>Thuế:</span>
                      <span>{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(selectedOrder.tax)}</span>
                    </div>
                    <div className="flex justify-between font-bold text-lg border-t pt-2">
                      <span>Tổng cộng:</span>
                      <span>{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(selectedOrder.total)}</span>
                    </div>
                    <div className="flex justify-between text-sm text-muted-foreground">
                      <span>Thanh toán:</span>
                      <span>{getPaymentMethodLabel(selectedOrder)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedOrder(null)}>
              Đóng
            </Button>
            <Button>
              <Printer className="mr-2 h-4 w-4" />
              In hóa đơn
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
