"use client"

import { useState, useMemo } from "react"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Skeleton } from "@/components/ui/skeleton"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Search,
  Calendar,
  Clock,
  Users,
  Phone,
  Mail,
  MapPin,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Eye,
  RefreshCcw,
  AlertCircle,
  User,
  CalendarCheck,
  CalendarClock,
  TrendingUp,
} from "lucide-react"
import { useGetReservationsQuery } from "@/state/api"

// Helper functions
const formatDate = (date: string | Date) => {
  return new Date(date).toLocaleDateString("vi-VN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  })
}

const formatTime = (time: string) => {
  return time || "N/A"
}

const formatDateTime = (date: string | Date) => {
  return new Date(date).toLocaleString("vi-VN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  })
}

const getStatusBadge = (status: string) => {
  const statusMap: { [key: string]: { label: string; variant: any; icon: any } } = {
    pending: { label: "Chờ xác nhận", variant: "outline", icon: Clock },
    confirmed: { label: "Đã xác nhận", variant: "default", icon: CheckCircle },
    checked_in: { label: "Đã check-in", variant: "default", icon: CalendarCheck },
    completed: { label: "Hoàn thành", variant: "default", icon: CheckCircle },
    cancelled: { label: "Đã hủy", variant: "destructive", icon: XCircle },
    no_show: { label: "Không đến", variant: "destructive", icon: AlertTriangle },
  }
  const statusInfo = statusMap[status?.toLowerCase()] || {
    label: status,
    variant: "outline",
    icon: Clock,
  }
  const Icon = statusInfo.icon
  return (
    <Badge variant={statusInfo.variant}>
      <Icon className="w-3 h-3 mr-1" />
      {statusInfo.label}
    </Badge>
  )
}

export default function CustomerReservationsPage() {
  // API hooks
  const { data: reservations = [], isLoading, error, refetch } = useGetReservationsQuery()

  // State
  // State
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [dateFilter, setDateFilter] = useState("all")
  const [selectedReservation, setSelectedReservation] = useState<any>(null)
  const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false)

  // Handlers
  const handleRefresh = () => {
    refetch()
  }

  const handleViewDetails = (reservation: any) => {
    setSelectedReservation(reservation)
    setIsDetailsDialogOpen(true)
  }

  // Computed values
  const filteredReservations = useMemo(() => {
    let filtered = reservations

    // Filter by search (customer name or phone)
    if (searchTerm) {
      const search = searchTerm.toLowerCase()
      filtered = filtered.filter(
        (res: any) =>
          res.customerName?.toLowerCase().includes(search) ||
          res.customerPhone?.includes(searchTerm) ||
          res.userId?.toString().includes(searchTerm)
      )
    }

    // Filter by status
    if (statusFilter !== "all") {
      filtered = filtered.filter((res: any) => res.status?.toLowerCase() === statusFilter)
    }

    // Filter by date
    if (dateFilter !== "all") {
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      
      filtered = filtered.filter((res: any) => {
        const resDate = new Date(res.reservationDate || res.date)
        resDate.setHours(0, 0, 0, 0)
        
        if (dateFilter === "today") {
          return resDate.getTime() === today.getTime()
        } else if (dateFilter === "upcoming") {
          return resDate >= today
        } else if (dateFilter === "past") {
          return resDate < today
        }
        return true
      })
    }

    return filtered
  }, [reservations, searchTerm, statusFilter, dateFilter])

  const statistics = useMemo(() => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const totalReservations = reservations.length
    const pending = reservations.filter((r: any) => r.status?.toLowerCase() === "pending").length
    const confirmed = reservations.filter((r: any) => r.status?.toLowerCase() === "confirmed").length
    const todayReservations = reservations.filter((r: any) => {
      const resDate = new Date(r.reservationDate || r.date)
      resDate.setHours(0, 0, 0, 0)
      return resDate.getTime() === today.getTime()
    }).length
    const upcoming = reservations.filter((r: any) => {
      const resDate = new Date(r.reservationDate || r.date)
      resDate.setHours(0, 0, 0, 0)
      return resDate >= today && r.status?.toLowerCase() !== "cancelled" && r.status?.toLowerCase() !== "completed"
    }).length
    const completedThisMonth = reservations.filter((r: any) => {
      const resDate = new Date(r.reservationDate || r.date)
      return (
        resDate.getMonth() === today.getMonth() &&
        resDate.getFullYear() === today.getFullYear() &&
        r.status?.toLowerCase() === "completed"
      )
    }).length

    return {
      totalReservations,
      pending,
      confirmed,
      todayReservations,
      upcoming,
      completedThisMonth,
    }
  }, [reservations])

  // Loading state
  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        {/* Header skeleton */}
        <div className="space-y-2">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-4 w-96" />
        </div>

        {/* Statistics skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {[...Array(6)].map((_, i) => (
            <Card key={i}>
              <CardHeader className="pb-2">
                <Skeleton className="h-4 w-24" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-16" />
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Filters skeleton */}
        <div className="flex gap-4">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-10 w-40" />
          <Skeleton className="h-10 w-40" />
        </div>

        {/* Table skeleton */}
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-48" />
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Error state
  if (error) {
    return (
      <div className="p-6">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Không thể tải danh sách đặt bàn. Vui lòng thử lại.
            <Button variant="outline" size="sm" className="ml-4" onClick={handleRefresh}>
              Thử lại
            </Button>
          </AlertDescription>
        </Alert>
      </div>
    )
  }

  // Success state
  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Quản lý đặt bàn</h1>
          <p className="text-muted-foreground mt-1">
            Quản lý và theo dõi đặt bàn của khách hàng
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={handleRefresh}>
          <RefreshCcw className="w-4 h-4 mr-2" />
          Làm mới
        </Button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Tổng đặt bàn
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-blue-500" />
              <div className="text-2xl font-bold">{statistics.totalReservations}</div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Chờ xác nhận
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-yellow-500" />
              <div className="text-2xl font-bold">{statistics.pending}</div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Đã xác nhận
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-500" />
              <div className="text-2xl font-bold">{statistics.confirmed}</div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Hôm nay
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <CalendarCheck className="w-5 h-5 text-blue-600" />
              <div className="text-2xl font-bold">{statistics.todayReservations}</div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Sắp tới
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <CalendarClock className="w-5 h-5 text-purple-500" />
              <div className="text-2xl font-bold">{statistics.upcoming}</div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Hoàn thành (tháng)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-emerald-500" />
              <div className="text-2xl font-bold">{statistics.completedThisMonth}</div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Tìm theo tên khách, SĐT, ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Trạng thái" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả trạng thái</SelectItem>
                <SelectItem value="pending">Chờ xác nhận</SelectItem>
                <SelectItem value="confirmed">Đã xác nhận</SelectItem>
                <SelectItem value="checked_in">Đã check-in</SelectItem>
                <SelectItem value="completed">Hoàn thành</SelectItem>
                <SelectItem value="cancelled">Đã hủy</SelectItem>
                <SelectItem value="no_show">Không đến</SelectItem>
              </SelectContent>
            </Select>
            <Select value={dateFilter} onValueChange={setDateFilter}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Thời gian" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả</SelectItem>
                <SelectItem value="today">Hôm nay</SelectItem>
                <SelectItem value="upcoming">Sắp tới</SelectItem>
                <SelectItem value="past">Đã qua</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Reservations Table */}
      <Card>
        <CardHeader>
          <CardTitle>Danh sách đặt bàn ({filteredReservations.length})</CardTitle>
          <CardDescription>
            Quản lý và theo dõi tất cả các đặt bàn
          </CardDescription>
        </CardHeader>
        <CardContent>
          {filteredReservations.length === 0 ? (
            <div className="text-center py-12">
              <Calendar className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">Không có đặt bàn nào</h3>
              <p className="text-muted-foreground mb-4">
                {searchTerm || statusFilter !== "all" || dateFilter !== "all"
                  ? "Không tìm thấy đặt bàn nào phù hợp với bộ lọc"
                  : "Chưa có đặt bàn nào trong hệ thống"}
              </p>
              {(searchTerm || statusFilter !== "all" || dateFilter !== "all") && (
                <Button
                  variant="outline"
                  onClick={() => {
                    setSearchTerm("")
                    setStatusFilter("all")
                    setDateFilter("all")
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
                  <TableHead>Khách hàng</TableHead>
                  <TableHead>Liên hệ</TableHead>
                  <TableHead>Ngày & Giờ</TableHead>
                  <TableHead>Số người</TableHead>
                  <TableHead>Bàn</TableHead>
                  <TableHead>Trạng thái</TableHead>
                  <TableHead className="text-right">Thao tác</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredReservations.map((reservation: any) => (
                  <TableRow key={reservation.reservationId}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar>
                          <AvatarFallback>
                            {(reservation.customerName || "?")
                              .split(" ")
                              .map((n: string) => n.charAt(0))
                              .join("")
                              .toUpperCase()
                              .slice(0, 2) || "?"}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="font-medium">{reservation.customerName || "N/A"}</div>
                          <div className="text-sm text-muted-foreground">
                            ID: {reservation.userId}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-sm">
                          <Phone className="w-3 h-3 text-muted-foreground" />
                          {reservation.customerPhone || "N/A"}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Mail className="w-3 h-3" />
                          {reservation.customerEmail || "N/A"}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-3 h-3 text-muted-foreground" />
                          {formatDate(reservation.reservationDate || reservation.date)}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Clock className="w-3 h-3" />
                          {formatTime(reservation.reservationTime || reservation.time)}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-muted-foreground" />
                        {reservation.numberOfGuests || reservation.partySize || 0}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-muted-foreground" />
                        {reservation.tableNumber || "N/A"}
                      </div>
                    </TableCell>
                    <TableCell>
                      {getStatusBadge(reservation.status)}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleViewDetails(reservation)}
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Details Dialog */}
      <Dialog open={isDetailsDialogOpen} onOpenChange={setIsDetailsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Chi tiết đặt bàn</DialogTitle>
            <DialogDescription>
              Thông tin chi tiết về đặt bàn #{selectedReservation?.reservationId}
            </DialogDescription>
          </DialogHeader>
          {selectedReservation && (
            <div className="space-y-6">
              {/* Customer Info */}
              <div>
                <h3 className="font-semibold mb-3">Thông tin khách hàng</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-sm text-muted-foreground">Tên khách hàng</div>
                    <div className="font-medium">{selectedReservation.customerName || "N/A"}</div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground">Mã khách hàng</div>
                    <div className="font-medium">#{selectedReservation.userId}</div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground">Số điện thoại</div>
                    <div className="font-medium">{selectedReservation.customerPhone || "N/A"}</div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground">Email</div>
                    <div className="font-medium">{selectedReservation.customerEmail || "N/A"}</div>
                  </div>
                </div>
              </div>

              {/* Reservation Details */}
              <div>
                <h3 className="font-semibold mb-3">Chi tiết đặt bàn</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-sm text-muted-foreground">Ngày đặt</div>
                    <div className="font-medium">
                      {formatDate(selectedReservation.reservationDate || selectedReservation.date)}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground">Giờ đặt</div>
                    <div className="font-medium">
                      {formatTime(selectedReservation.reservationTime || selectedReservation.time)}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground">Số người</div>
                    <div className="font-medium">
                      {selectedReservation.numberOfGuests || selectedReservation.partySize || 0} người
                    </div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground">Bàn</div>
                    <div className="font-medium">{selectedReservation.tableNumber || "N/A"}</div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground">Trạng thái</div>
                    <div className="mt-1">{getStatusBadge(selectedReservation.status)}</div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground">Ngày tạo</div>
                    <div className="font-medium">
                      {formatDateTime(selectedReservation.createdAt)}
                    </div>
                  </div>
                </div>
              </div>

              {/* Special Requests */}
              {selectedReservation.specialRequests && (
                <div>
                  <h3 className="font-semibold mb-2">Yêu cầu đặc biệt</h3>
                  <p className="text-sm">{selectedReservation.specialRequests}</p>
                </div>
              )}

              {/* Notes */}
              {selectedReservation.notes && (
                <div>
                  <h3 className="font-semibold mb-2">Ghi chú</h3>
                  <p className="text-sm text-muted-foreground">{selectedReservation.notes}</p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
