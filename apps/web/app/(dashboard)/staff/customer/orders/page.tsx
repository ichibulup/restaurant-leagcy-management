"use client"

import { useState, useMemo } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { 
  Search, 
  Eye, 
  ShoppingBag,
  Calendar,
  DollarSign,
  TrendingUp,
  CheckCircle,
  AlertCircle,
  Package,
  RefreshCcw,
  Star,
  Truck,
  Clock,
  MapPin
} from "lucide-react"
import { toast } from "sonner"
import { useGetAllOrdersQuery } from "@/state/api"
import Link from "next/link"

// Helper: Format currency
const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND'
  }).format(amount)
}

// Helper: Format date
const formatDate = (date: string): string => {
  return new Date(date).toLocaleDateString("vi-VN")
}

// Helper: Get order status badge
const getOrderStatusBadge = (status: string) => {
  const configs: Record<string, { className: string; label: string }> = {
    pending: { className: "bg-yellow-100 text-yellow-800", label: "Chờ xử lý" },
    confirmed: { className: "bg-blue-100 text-blue-800", label: "Đã xác nhận" },
    preparing: { className: "bg-purple-100 text-purple-800", label: "Đang chuẩn bị" },
    ready: { className: "bg-green-100 text-green-800", label: "Sẵn sàng" },
    delivered: { className: "bg-teal-100 text-teal-800", label: "Đã giao" },
    completed: { className: "bg-gray-100 text-gray-800", label: "Hoàn thành" },
    cancelled: { className: "bg-red-100 text-red-800", label: "Đã hủy" },
  }
  const config = configs[status?.toLowerCase()] || { className: "", label: "Không xác định" }
  return config
}

// Helper: Get order type badge
const getOrderTypeBadge = (type: string) => {
  const configs: Record<string, { className: string; label: string; icon: any }> = {
    dine_in: { className: "bg-blue-100 text-blue-800", label: "Tại chỗ", icon: ShoppingBag },
    takeout: { className: "bg-purple-100 text-purple-800", label: "Mang về", icon: Package },
    delivery: { className: "bg-orange-100 text-orange-800", label: "Giao hàng", icon: Truck },
  }
  const config = configs[type?.toLowerCase()] || { className: "", label: "Không xác định", icon: ShoppingBag }
  return config
}

// Helper: Get payment status badge
const getPaymentStatusBadge = (status: string) => {
  const configs: Record<string, { className: string; label: string }> = {
    pending: { className: "bg-yellow-100 text-yellow-800", label: "Chưa thanh toán" },
    paid: { className: "bg-green-100 text-green-800", label: "Đã thanh toán" },
    refunded: { className: "bg-red-100 text-red-800", label: "Đã hoàn tiền" },
    partial: { className: "bg-orange-100 text-orange-800", label: "Thanh toán một phần" },
  }
  const config = configs[status?.toLowerCase()] || { className: "", label: "Không xác định" }
  return config
}

export default function CustomerOrdersPage() {
  // API hooks
  const { data: orders = [], isLoading, error, refetch } = useGetAllOrdersQuery()
  
  // Filter state
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [typeFilter, setTypeFilter] = useState("all")
  const [paymentFilter, setPaymentFilter] = useState("all")
  
  // Modal state
  const [selectedOrder, setSelectedOrder] = useState<any>(null)
  const [isDetailsOpen, setIsDetailsOpen] = useState(false)
  
  // Filter orders
  const filteredOrders = useMemo(() => {
    return orders.filter((order: any) => {
      const matchesSearch = 
        order.id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.customer?.fullName?.toLowerCase().includes(searchTerm.toLowerCase())
      
      const matchesStatus = statusFilter === "all" || order.status?.toLowerCase() === statusFilter.toLowerCase()
      const matchesType = typeFilter === "all" || order.orderType?.toLowerCase() === typeFilter.toLowerCase()
      const matchesPayment = paymentFilter === "all" || order.paymentStatus?.toLowerCase() === paymentFilter.toLowerCase()
      
      return matchesSearch && matchesStatus && matchesType && matchesPayment
    })
  }, [orders, searchTerm, statusFilter, typeFilter, paymentFilter])
  
  // Calculate statistics
  const statistics = useMemo(() => {
    const totalOrders = orders.length
    const totalRevenue = orders.reduce((sum: number, order: any) => sum + (order.totalAmount || 0), 0)
    const completedOrders = orders.filter((o: any) => o.status?.toLowerCase() === "completed").length
    const pendingOrders = orders.filter((o: any) => o.status?.toLowerCase() === "pending").length
    const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0
    
    return {
      totalOrders,
      totalRevenue,
      completedOrders,
      pendingOrders,
      avgOrderValue
    }
  }, [orders])
  
  // Handlers
  const handleRefresh = () => {
    refetch()
    toast.success("Đã làm mới danh sách đơn hàng")
  }
  
  const handleViewDetails = (order: any) => {
    setSelectedOrder(order)
    setIsDetailsOpen(true)
  }
  
  // Loading state
  if (isLoading) {
    return (
      <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
        <div className="flex items-center justify-between">
          <div>
            <Skeleton className="h-8 w-64 mb-2" />
            <Skeleton className="h-4 w-96" />
          </div>
          <Skeleton className="h-10 w-32" />
        </div>
        
        <div className="flex gap-4">
          <Skeleton className="h-10 flex-1" />
          <Skeleton className="h-10 w-32" />
          <Skeleton className="h-10 w-32" />
        </div>
        
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-8 w-24 mt-2" />
              </CardHeader>
            </Card>
          ))}
        </div>
        
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-48" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-64 w-full" />
          </CardContent>
        </Card>
      </div>
    )
  }
  
  // Error state
  if (error) {
    return (
      <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Không thể tải danh sách đơn hàng. Vui lòng thử lại.
          </AlertDescription>
        </Alert>
        <Button onClick={handleRefresh} variant="outline">
          <RefreshCcw className="mr-2 h-4 w-4" />
          Thử lại
        </Button>
      </div>
    )
  }

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Đơn hàng của khách</h1>
          <p className="text-muted-foreground">
            Theo dõi và quản lý tất cả đơn hàng từ khách hàng
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleRefresh}>
            <RefreshCcw className="h-4 w-4" />
          </Button>
          <Link href="/staff/orders/new">
            <Button>
              <ShoppingBag className="mr-2 h-4 w-4" />
              Tạo đơn mới
            </Button>
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-4 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Tìm theo mã đơn, tên khách..."
            className="pl-8"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[160px]">
            <SelectValue placeholder="Trạng thái" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tất cả</SelectItem>
            <SelectItem value="pending">Chờ xử lý</SelectItem>
            <SelectItem value="confirmed">Đã xác nhận</SelectItem>
            <SelectItem value="preparing">Đang chuẩn bị</SelectItem>
            <SelectItem value="ready">Sẵn sàng</SelectItem>
            <SelectItem value="delivered">Đã giao</SelectItem>
            <SelectItem value="completed">Hoàn thành</SelectItem>
            <SelectItem value="cancelled">Đã hủy</SelectItem>
          </SelectContent>
        </Select>
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-[160px]">
            <SelectValue placeholder="Loại đơn" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tất cả loại</SelectItem>
            <SelectItem value="dine_in">Tại chỗ</SelectItem>
            <SelectItem value="takeout">Mang về</SelectItem>
            <SelectItem value="delivery">Giao hàng</SelectItem>
          </SelectContent>
        </Select>
        <Select value="paymentFilter" onValueChange={setPaymentFilter}>
          <SelectTrigger className="w-[160px]">
            <SelectValue placeholder="Thanh toán" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tất cả</SelectItem>
            <SelectItem value="pending">Chưa thanh toán</SelectItem>
            <SelectItem value="paid">Đã thanh toán</SelectItem>
            <SelectItem value="refunded">Đã hoàn tiền</SelectItem>
            <SelectItem value="partial">Một phần</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Statistics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tổng đơn hàng</CardTitle>
            <ShoppingBag className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statistics.totalOrders}</div>
            <p className="text-xs text-muted-foreground">
              {filteredOrders.length !== statistics.totalOrders && 
                `${filteredOrders.length} đang hiển thị`
              }
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tổng doanh thu</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(statistics.totalRevenue)}</div>
            <p className="text-xs text-muted-foreground">Từ tất cả đơn hàng</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Đơn hoàn thành</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statistics.completedOrders}</div>
            <p className="text-xs text-muted-foreground">
              {statistics.totalOrders > 0 
                ? `${((statistics.completedOrders / statistics.totalOrders) * 100).toFixed(0)}%` 
                : "0%"
              } tổng đơn
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Đơn chờ xử lý</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statistics.pendingOrders}</div>
            <p className="text-xs text-muted-foreground">Cần xử lý ngay</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Giá trị TB</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(statistics.avgOrderValue)}</div>
            <p className="text-xs text-muted-foreground">Trên mỗi đơn</p>
          </CardContent>
        </Card>
      </div>

      {/* Orders Table */}
      <Card>
        <CardHeader>
          <CardTitle>Danh sách đơn hàng</CardTitle>
          <CardDescription>
            Theo dõi chi tiết từng đơn hàng của khách
          </CardDescription>
        </CardHeader>
        <CardContent>
          {filteredOrders.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <ShoppingBag className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">
                {searchTerm || statusFilter !== "all" || typeFilter !== "all" || paymentFilter !== "all"
                  ? "Không tìm thấy đơn hàng"
                  : "Chưa có đơn hàng"
                }
              </h3>
              <p className="text-sm text-muted-foreground mb-4">
                {searchTerm || statusFilter !== "all" || typeFilter !== "all" || paymentFilter !== "all"
                  ? "Thử thay đổi bộ lọc"
                  : "Đơn hàng sẽ hiển thị ở đây"
                }
              </p>
              {(searchTerm || statusFilter !== "all" || typeFilter !== "all" || paymentFilter !== "all") && (
                <Button
                  variant="outline"
                  onClick={() => {
                    setSearchTerm("")
                    setStatusFilter("all")
                    setTypeFilter("all")
                    setPaymentFilter("all")
                  }}
                >
                  Xóa bộ lọc
                </Button>
              )}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Mã đơn</TableHead>
                  <TableHead>Khách hàng</TableHead>
                  <TableHead>Loại đơn</TableHead>
                  <TableHead>Ngày đặt</TableHead>
                  <TableHead>Tổng tiền</TableHead>
                  <TableHead>Thanh toán</TableHead>
                  <TableHead>Trạng thái</TableHead>
                  <TableHead>Đánh giá</TableHead>
                  <TableHead className="text-right">Thao tác</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredOrders.map((order: any) => {
                  const statusBadge = getOrderStatusBadge(order.status || "pending")
                  const typeBadge = getOrderTypeBadge(order.orderType || "dine_in")
                  const paymentBadge = getPaymentStatusBadge(order.paymentStatus || "pending")
                  const TypeIcon = typeBadge.icon
                  
                  return (
                    <TableRow key={order.id}>
                      <TableCell className="font-medium">{order.id}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div>
                            <div className="font-medium">
                              {order.customer?.fullName || order.customerName || "Khách vãng lai"}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {order.customer?.phoneNumber || order.customerPhone || "N/A"}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className={typeBadge.className}>
                          <TypeIcon className="h-3 w-3 mr-1" />
                          {typeBadge.label}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1 text-sm">
                          <Calendar className="h-3 w-3 text-muted-foreground" />
                          {order.createdAt 
                            ? formatDate(order.createdAt)
                            : "N/A"
                          }
                        </div>
                      </TableCell>
                      <TableCell className="font-medium">
                        {formatCurrency(order.totalAmount || 0)}
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className={paymentBadge.className}>
                          {paymentBadge.label}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className={statusBadge.className}>
                          {statusBadge.label}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {order.rating ? (
                          <div className="flex items-center gap-1">
                            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                            <span className="text-sm font-medium">{order.rating}</span>
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground">Chưa đánh giá</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleViewDetails(order)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Order Details Dialog */}
      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Chi tiết đơn hàng #{selectedOrder?.id}</DialogTitle>
            <DialogDescription>
              Thông tin chi tiết về đơn hàng
            </DialogDescription>
          </DialogHeader>
          
          {selectedOrder && (
            <div className="space-y-6">
              {/* Customer Info */}
              <div className="space-y-2">
                <h4 className="font-semibold flex items-center gap-2">
                  Thông tin khách hàng
                </h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">Tên:</span>
                    <p className="font-medium">{selectedOrder.customer?.fullName || selectedOrder.customerName || "N/A"}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Số điện thoại:</span>
                    <p className="font-medium">{selectedOrder.customer?.phoneNumber || selectedOrder.customerPhone || "N/A"}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Email:</span>
                    <p className="font-medium">{selectedOrder.customer?.email || selectedOrder.customerEmail || "N/A"}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Loại đơn:</span>
                    <div className="mt-1">
                      <Badge variant="secondary" className={getOrderTypeBadge(selectedOrder.orderType || "dine_in").className}>
                        {getOrderTypeBadge(selectedOrder.orderType || "dine_in").label}
                      </Badge>
                    </div>
                  </div>
                </div>
                {selectedOrder.deliveryAddress && (
                  <div className="flex items-start gap-2 mt-2 p-2 bg-muted rounded-md">
                    <MapPin className="h-4 w-4 mt-0.5 text-muted-foreground" />
                    <div>
                      <span className="text-xs text-muted-foreground">Địa chỉ giao hàng:</span>
                      <p className="text-sm">{selectedOrder.deliveryAddress}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Order Items */}
              <div className="space-y-2">
                <h4 className="font-semibold flex items-center gap-2">
                  <Package className="h-4 w-4" />
                  Món ăn đã đặt
                </h4>
                <div className="border rounded-lg overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Món ăn</TableHead>
                        <TableHead className="text-center">SL</TableHead>
                        <TableHead className="text-right">Đơn giá</TableHead>
                        <TableHead className="text-right">Thành tiền</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {selectedOrder.items?.map((item: any, index: number) => (
                        <TableRow key={index}>
                          <TableCell>{item.menuItem?.name || item.name || "N/A"}</TableCell>
                          <TableCell className="text-center">{item.quantity || 0}</TableCell>
                          <TableCell className="text-right">{formatCurrency(item.price || 0)}</TableCell>
                          <TableCell className="text-right font-medium">
                            {formatCurrency((item.quantity || 0) * (item.price || 0))}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>

              {/* Payment Summary */}
              <div className="space-y-2">
                <h4 className="font-semibold">Tổng kết thanh toán</h4>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Tổng tiền hàng:</span>
                    <span>{formatCurrency(selectedOrder.subtotal || selectedOrder.totalAmount || 0)}</span>
                  </div>
                  {selectedOrder.tax && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Thuế (10%):</span>
                      <span>{formatCurrency(selectedOrder.tax)}</span>
                    </div>
                  )}
                  {selectedOrder.discount > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>Giảm giá:</span>
                      <span>-{formatCurrency(selectedOrder.discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between pt-2 border-t font-semibold text-base">
                    <span>Tổng cộng:</span>
                    <span>{formatCurrency(selectedOrder.totalAmount || 0)}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-2">
                  <span className="text-sm text-muted-foreground">Trạng thái thanh toán:</span>
                  <Badge variant="secondary" className={getPaymentStatusBadge(selectedOrder.paymentStatus || "pending").className}>
                    {getPaymentStatusBadge(selectedOrder.paymentStatus || "pending").label}
                  </Badge>
                </div>
              </div>

              {/* Order Status */}
              <div className="space-y-2">
                <h4 className="font-semibold">Trạng thái đơn hàng</h4>
                <Badge variant="secondary" className={getOrderStatusBadge(selectedOrder.status || "pending").className}>
                  {getOrderStatusBadge(selectedOrder.status || "pending").label}
                </Badge>
              </div>

              {/* Rating & Feedback */}
              {(selectedOrder.rating || selectedOrder.feedback) && (
                <div className="space-y-2">
                  <h4 className="font-semibold flex items-center gap-2">
                    <Star className="h-4 w-4" />
                    Đánh giá từ khách hàng
                  </h4>
                  {selectedOrder.rating && (
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`h-5 w-5 ${
                            star <= selectedOrder.rating
                              ? "fill-yellow-400 text-yellow-400"
                              : "text-gray-300"
                          }`}
                        />
                      ))}
                      <span className="ml-2 text-sm font-medium">{selectedOrder.rating}/5</span>
                    </div>
                  )}
                  {selectedOrder.feedback && (
                    <p className="text-sm p-3 bg-muted rounded-md">{selectedOrder.feedback}</p>
                  )}
                </div>
              )}

              {/* Notes */}
              {selectedOrder.notes && (
                <div className="space-y-2">
                  <h4 className="font-semibold">Ghi chú</h4>
                  <p className="text-sm p-3 bg-muted rounded-md">{selectedOrder.notes}</p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
