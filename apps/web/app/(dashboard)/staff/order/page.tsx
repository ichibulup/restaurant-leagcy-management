"use client"

import { useState, useMemo } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Skeleton } from "@/components/ui/skeleton"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Clock, Eye, CheckCircle, AlertCircle, Search, RefreshCcw, Plus } from "lucide-react"
import Link from "next/link"
import { useGetAllOrdersQuery, useUpdateOrderMutation } from "@/state/api"
import { toast } from "sonner"

// Helper function: Get relative time in Vietnamese
const getRelativeTime = (date: string | Date) => {
  const now = new Date().getTime()
  const orderTime = new Date(date).getTime()
  const diffMs = now - orderTime
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)

  if (diffMins < 1) return "Vừa xong"
  if (diffMins < 60) return `${diffMins} phút trước`
  if (diffHours < 24) return `${diffHours} giờ trước`
  return `${diffDays} ngày trước`
}

// Helper function: Format currency
const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('vi-VN', { 
    style: 'currency', 
    currency: 'VND' 
  }).format(amount)
}

// Helper function: Get status badge configuration
const getStatusBadge = (status: string) => {
  const config: Record<string, { label: string; variant: "destructive" | "secondary" | "default" | "outline" }> = {
    pending: { label: "Chờ xử lý", variant: "destructive" },
    preparing: { label: "Đang chuẩn bị", variant: "secondary" },
    ready: { label: "Sẵn sàng", variant: "default" },
    served: { label: "Đã phục vụ", variant: "outline" },
    completed: { label: "Hoàn thành", variant: "outline" },
    cancelled: { label: "Đã hủy", variant: "outline" }
  }
  return config[status] || { label: status, variant: "outline" }
}

// Helper function: Get priority badge
const getPriorityLevel = (priority: string) => {
  const config: Record<string, { label: string; variant: "destructive" | "secondary" | "default" }> = {
    high: { label: "Ưu tiên cao", variant: "destructive" },
    medium: { label: "Trung bình", variant: "secondary" },
    low: { label: "Thấp", variant: "default" }
  }
  return config[priority] || { label: priority, variant: "default" }
}

export default function StaffOrdersPage() {
  // API hooks
  const { data: orders = [], isLoading, error, refetch } = useGetAllOrdersQuery()
  const [updateOrder, { isLoading: isUpdating }] = useUpdateOrderMutation()

  // State management
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [priorityFilter, setPriorityFilter] = useState("all")
  const [selectedOrder, setSelectedOrder] = useState<any>(null)
  const [dialogOpen, setDialogOpen] = useState(false)

  // Filter orders
  const filteredOrders = useMemo(() => {
    return orders.filter((order: any) => {
      const matchesSearch = 
        order.id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.table?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.customer?.fullName?.toLowerCase().includes(searchTerm.toLowerCase())
      
      const matchesStatus = statusFilter === "all" || order.status === statusFilter
      const matchesPriority = priorityFilter === "all" || order.priority === priorityFilter
      
      return matchesSearch && matchesStatus && matchesPriority
    }).sort((a: any, b: any) => {
      // Sort by priority (high first) then by creation time (newest first)
      if (a.priority === 'high' && b.priority !== 'high') return -1
      if (a.priority !== 'high' && b.priority === 'high') return 1
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    })
  }, [orders, searchTerm, statusFilter, priorityFilter])

  // Calculate statistics
  const statistics = useMemo(() => {
    const pending = orders.filter((o: any) => o.status === 'pending').length
    const preparing = orders.filter((o: any) => o.status === 'preparing').length
    const ready = orders.filter((o: any) => o.status === 'ready').length
    const served = orders.filter((o: any) => o.status === 'served' || o.status === 'completed').length
    
    return { pending, preparing, ready, served }
  }, [orders])

  // Handler: Refresh data
  const handleRefresh = () => {
    refetch()
    toast.success("Đã làm mới dữ liệu")
  }

  // Handler: View order details
  const handleViewDetails = (order: any) => {
    setSelectedOrder(order)
    setDialogOpen(true)
  }

  // Handler: Update order status
  const handleUpdateStatus = async (orderId: string, newStatus: string) => {
    try {
      await updateOrder({ id: orderId, data: { status: newStatus } }).unwrap()
      toast.success(`Đã cập nhật trạng thái đơn hàng thành "${getStatusBadge(newStatus).label}"`)
      refetch()
    } catch (error) {
      console.error('Failed to update order status:', error)
      toast.error("Không thể cập nhật trạng thái đơn hàng")
    }
  }

  // Loading state
  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-10 w-32" />
        </div>
        <Card>
          <CardContent className="p-6">
            <div className="grid gap-4 md:grid-cols-3">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          </CardContent>
        </Card>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-64 w-full" />
          ))}
        </div>
      </div>
    )
  }

  // Error state
  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Alert className="max-w-md">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Không thể tải dữ liệu</AlertTitle>
          <AlertDescription className="mt-2 space-y-2">
            <p>Đã xảy ra lỗi khi tải danh sách đơn hàng. Vui lòng thử lại.</p>
            <Button onClick={handleRefresh} variant="outline" size="sm">
              <RefreshCcw className="h-4 w-4 mr-2" />
              Thử lại
            </Button>
          </AlertDescription>
        </Alert>
      </div>
    )
  }

  // Success state - Render orders page
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Quản lý đơn hàng</h1>
          <p className="text-muted-foreground">
            Theo dõi và xử lý đơn hàng từ khách hàng
          </p>
        </div>
        <div className="flex gap-2">
          <Button onClick={handleRefresh} variant="outline">
            <RefreshCcw className="h-4 w-4 mr-2" />
            Làm mới
          </Button>
          <Link href="/dashboard/staff/orders/new">
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Nhận đơn mới
            </Button>
          </Link>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="grid gap-4 md:grid-cols-3">
            <div className="relative">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Tìm kiếm đơn hàng, bàn, khách hàng..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Trạng thái" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả trạng thái</SelectItem>
                <SelectItem value="pending">Chờ xử lý</SelectItem>
                <SelectItem value="preparing">Đang chuẩn bị</SelectItem>
                <SelectItem value="ready">Sẵn sàng</SelectItem>
                <SelectItem value="served">Đã phục vụ</SelectItem>
                <SelectItem value="completed">Hoàn thành</SelectItem>
              </SelectContent>
            </Select>
            <Select value={priorityFilter} onValueChange={setPriorityFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Độ ưu tiên" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả mức độ</SelectItem>
                <SelectItem value="high">Ưu tiên cao</SelectItem>
                <SelectItem value="medium">Trung bình</SelectItem>
                <SelectItem value="low">Thấp</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Empty state */}
      {filteredOrders.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <AlertCircle className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-lg font-medium mb-1">
              {searchTerm || statusFilter !== "all" || priorityFilter !== "all"
                ? "Không tìm thấy đơn hàng"
                : "Chưa có đơn hàng nào"}
            </p>
            <p className="text-sm text-muted-foreground mb-4">
              {searchTerm || statusFilter !== "all" || priorityFilter !== "all"
                ? "Thử thay đổi bộ lọc tìm kiếm"
                : "Đơn hàng mới sẽ hiển thị ở đây"}
            </p>
            {(searchTerm || statusFilter !== "all" || priorityFilter !== "all") && (
              <Button
                variant="outline"
                onClick={() => {
                  setSearchTerm("")
                  setStatusFilter("all")
                  setPriorityFilter("all")
                }}
              >
                Xóa bộ lọc
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      {/* Orders grid */}
      {filteredOrders.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredOrders.map((order: any) => {
            const statusBadge = getStatusBadge(order.status)
            const priorityBadge = order.priority ? getPriorityLevel(order.priority) : null
            const isHighPriority = order.priority === 'high'

            return (
              <Card 
                key={order.id} 
                className={isHighPriority ? "border-orange-500 bg-orange-50/50" : ""}
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">{order.id}</CardTitle>
                      <CardDescription>
                        {order.table?.name || "Không có bàn"} • {order.customer?.fullName || "Khách vãng lai"}
                      </CardDescription>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <Badge variant={statusBadge.variant}>
                        {statusBadge.label}
                      </Badge>
                      {priorityBadge && (
                        <Badge variant={priorityBadge.variant} className="text-xs">
                          {priorityBadge.label}
                        </Badge>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {/* Items */}
                    <div className="space-y-1">
                      {order.items?.slice(0, 3).map((item: any, index: number) => (
                        <div key={index} className="flex justify-between text-sm">
                          <span>{item.quantity}x {item.menuItem?.name || item.name || "Món ăn"}</span>
                          <span>{formatCurrency(item.price || 0)}</span>
                        </div>
                      ))}
                      {order.items?.length > 3 && (
                        <p className="text-xs text-muted-foreground">
                          +{order.items.length - 3} món khác
                        </p>
                      )}
                    </div>
                    
                    {/* Total */}
                    <div className="border-t pt-2">
                      <div className="flex justify-between font-medium">
                        <span>Tổng cộng:</span>
                        <span>{formatCurrency(order.totalAmount || 0)}</span>
                      </div>
                    </div>

                    {/* Time Info */}
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        <span>{getRelativeTime(order.createdAt)}</span>
                      </div>
                      <span>
                        {new Date(order.createdAt).toLocaleTimeString('vi-VN', { 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}
                      </span>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2 pt-2">
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="flex-1"
                        onClick={() => handleViewDetails(order)}
                      >
                        <Eye className="h-4 w-4 mr-1" />
                        Chi tiết
                      </Button>
                      
                      {order.status === 'pending' && (
                        <Button 
                          size="sm" 
                          className="flex-1"
                          onClick={() => handleUpdateStatus(order.id, 'preparing')}
                          disabled={isUpdating}
                        >
                          <CheckCircle className="h-4 w-4 mr-1" />
                          Xác nhận
                        </Button>
                      )}
                      
                      {order.status === 'preparing' && (
                        <Button 
                          size="sm" 
                          className="flex-1"
                          onClick={() => handleUpdateStatus(order.id, 'ready')}
                          disabled={isUpdating}
                        >
                          <CheckCircle className="h-4 w-4 mr-1" />
                          Sẵn sàng
                        </Button>
                      )}
                      
                      {order.status === 'ready' && (
                        <Button 
                          size="sm" 
                          className="flex-1"
                          onClick={() => handleUpdateStatus(order.id, 'served')}
                          disabled={isUpdating}
                        >
                          Phục vụ
                        </Button>
                      )}

                      {order.status === 'served' && (
                        <Button 
                          size="sm" 
                          className="flex-1"
                          onClick={() => handleUpdateStatus(order.id, 'completed')}
                          disabled={isUpdating}
                        >
                          Hoàn thành
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      {/* Statistics Summary */}
      {orders.length > 0 && (
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-red-500" />
                <div>
                  <p className="text-sm font-medium">Chờ xử lý</p>
                  <p className="text-2xl font-bold">{statistics.pending}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-yellow-500" />
                <div>
                  <p className="text-sm font-medium">Đang chuẩn bị</p>
                  <p className="text-2xl font-bold">{statistics.preparing}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-green-500" />
                <div>
                  <p className="text-sm font-medium">Sẵn sàng</p>
                  <p className="text-2xl font-bold">{statistics.ready}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-blue-500" />
                <div>
                  <p className="text-sm font-medium">Đã phục vụ</p>
                  <p className="text-2xl font-bold">{statistics.served}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Order Details Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Chi tiết đơn hàng {selectedOrder?.id}</DialogTitle>
            <DialogDescription>
              Thông tin chi tiết về đơn hàng
            </DialogDescription>
          </DialogHeader>
          
          {selectedOrder && (
            <div className="space-y-4">
              {/* Order info */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Mã đơn hàng</p>
                  <p className="text-lg font-semibold">{selectedOrder.id}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Trạng thái</p>
                  <Badge variant={getStatusBadge(selectedOrder.status).variant}>
                    {getStatusBadge(selectedOrder.status).label}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Bàn</p>
                  <p>{selectedOrder.table?.name || "Không có bàn"}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Khách hàng</p>
                  <p>{selectedOrder.customer?.fullName || "Khách vãng lai"}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Thời gian đặt</p>
                  <p>{new Date(selectedOrder.createdAt).toLocaleString('vi-VN')}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Độ ưu tiên</p>
                  {selectedOrder.priority ? (
                    <Badge variant={getPriorityLevel(selectedOrder.priority).variant}>
                      {getPriorityLevel(selectedOrder.priority).label}
                    </Badge>
                  ) : (
                    <p className="text-sm text-muted-foreground">Không có</p>
                  )}
                </div>
              </div>

              {/* Items */}
              <div>
                <h3 className="font-semibold mb-2">Món ăn</h3>
                <div className="space-y-2">
                  {selectedOrder.items?.map((item: any, index: number) => (
                    <div key={index} className="flex justify-between items-start p-3 bg-muted rounded-lg">
                      <div className="flex-1">
                        <p className="font-medium">{item.menuItem?.name || item.name || "Món ăn"}</p>
                        {item.notes && (
                          <p className="text-sm text-muted-foreground mt-1">{item.notes}</p>
                        )}
                      </div>
                      <div className="text-right">
                        <p className="font-medium">{item.quantity}x {formatCurrency(item.price || 0)}</p>
                        <p className="text-sm text-muted-foreground">
                          = {formatCurrency((item.quantity || 0) * (item.price || 0))}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Totals */}
              <div className="border-t pt-4 space-y-2">
                <div className="flex justify-between">
                  <span>Tạm tính:</span>
                  <span>{formatCurrency(selectedOrder.subtotalAmount || selectedOrder.totalAmount || 0)}</span>
                </div>
                {selectedOrder.discountAmount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Giảm giá:</span>
                    <span>-{formatCurrency(selectedOrder.discountAmount)}</span>
                  </div>
                )}
                {selectedOrder.taxAmount > 0 && (
                  <div className="flex justify-between">
                    <span>Thuế:</span>
                    <span>{formatCurrency(selectedOrder.taxAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-lg font-bold border-t pt-2">
                  <span>Tổng cộng:</span>
                  <span>{formatCurrency(selectedOrder.totalAmount || 0)}</span>
                </div>
              </div>

              {/* Notes */}
              {selectedOrder.notes && (
                <div>
                  <h3 className="font-semibold mb-2">Ghi chú</h3>
                  <p className="text-sm text-muted-foreground bg-muted p-3 rounded-lg">
                    {selectedOrder.notes}
                  </p>
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-2 pt-4">
                {selectedOrder.status === 'pending' && (
                  <Button 
                    onClick={() => {
                      handleUpdateStatus(selectedOrder.id, 'preparing')
                      setDialogOpen(false)
                    }}
                    disabled={isUpdating}
                    className="flex-1"
                  >
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Xác nhận đơn hàng
                  </Button>
                )}
                {selectedOrder.status === 'preparing' && (
                  <Button 
                    onClick={() => {
                      handleUpdateStatus(selectedOrder.id, 'ready')
                      setDialogOpen(false)
                    }}
                    disabled={isUpdating}
                    className="flex-1"
                  >
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Đánh dấu sẵn sàng
                  </Button>
                )}
                {selectedOrder.status === 'ready' && (
                  <Button 
                    onClick={() => {
                      handleUpdateStatus(selectedOrder.id, 'served')
                      setDialogOpen(false)
                    }}
                    disabled={isUpdating}
                    className="flex-1"
                  >
                    Đã phục vụ
                  </Button>
                )}
                {selectedOrder.status === 'served' && (
                  <Button 
                    onClick={() => {
                      handleUpdateStatus(selectedOrder.id, 'completed')
                      setDialogOpen(false)
                    }}
                    disabled={isUpdating}
                    className="flex-1"
                  >
                    Hoàn thành đơn
                  </Button>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
