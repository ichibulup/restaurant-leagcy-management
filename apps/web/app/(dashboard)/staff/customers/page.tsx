"use client"

import { useState, useMemo } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Skeleton } from "@/components/ui/skeleton"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { 
  Plus,
  Search,
  Filter,
  MoreHorizontal,
  Edit,
  Trash2,
  Eye,
  UserCheck,
  Calendar,
  Star,
  Phone,
  Mail,
  MapPin,
  Gift,
  AlertCircle,
  RefreshCcw
} from "lucide-react"
import { Input } from "@/components/ui/input"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { useGetAllUsersQuery } from "@/state/api"

// Helper: Format currency
const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND'
  }).format(amount)
}

// Helper: Get membership level badge
const getMembershipBadge = (level: string) => {
  const configs: Record<string, { variant: string; className: string; label: string }> = {
    vip: { variant: "secondary", className: "bg-purple-100 text-purple-800", label: "VIP" },
    gold: { variant: "secondary", className: "bg-yellow-100 text-yellow-800", label: "Gold" },
    silver: { variant: "secondary", className: "bg-gray-100 text-gray-800", label: "Silver" },
    bronze: { variant: "secondary", className: "bg-orange-100 text-orange-800", label: "Bronze" },
  }
  const config = configs[level?.toLowerCase()] || { variant: "secondary", className: "", label: "Thành viên" }
  return { ...config }
}

// Helper: Get status badge
const getStatusBadge = (status: string) => {
  const configs: Record<string, { className: string; label: string }> = {
    active: { className: "bg-green-100 text-green-800", label: "Hoạt động" },
    inactive: { className: "bg-gray-100 text-gray-800", label: "Không hoạt động" },
    blocked: { className: "bg-red-100 text-red-800", label: "Bị chặn" },
  }
  const config = configs[status?.toLowerCase()] || { className: "", label: "Không xác định" }
  return config
}

export default function CustomersPage() {
  const router = useRouter()
  
  // API hooks
  const { data: users = [], isLoading, error, refetch } = useGetAllUsersQuery()
  
  // Filter state
  const [searchTerm, setSearchTerm] = useState("")
  const [levelFilter, setLevelFilter] = useState("all")
  const [statusFilter, setStatusFilter] = useState("all")
  
  // Filter users
  const filteredUsers = useMemo(() => {
    return users.filter((user: any) => {
      const matchesSearch = 
        user.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.phoneNumber?.includes(searchTerm)
      
      const matchesLevel = levelFilter === "all" || user.membershipLevel?.toLowerCase() === levelFilter.toLowerCase()
      const matchesStatus = statusFilter === "all" || user.status?.toLowerCase() === statusFilter.toLowerCase()
      
      return matchesSearch && matchesLevel && matchesStatus
    })
  }, [users, searchTerm, levelFilter, statusFilter])
  
  // Calculate statistics
  const statistics = useMemo(() => {
    const totalCustomers = users.length
    const vipCustomers = users.filter((u: any) => u.membershipLevel?.toLowerCase() === "vip").length
    const avgSpending = users.reduce((sum: number, u: any) => sum + (u.totalSpent || 0), 0) / (totalCustomers || 1)
    const activeCustomers = users.filter((u: any) => u.status?.toLowerCase() === "active").length
    const returnRate = totalCustomers > 0 ? Math.round((activeCustomers / totalCustomers) * 100) : 0
    
    return {
      totalCustomers,
      vipCustomers,
      avgSpending,
      returnRate
    }
  }, [users])
  
  // Handlers
  const handleRefresh = () => {
    refetch()
    toast.success("Đã làm mới danh sách khách hàng")
  }
  
  const handleViewProfile = (userId: string) => {
    router.push(`/staff/customers/profile/${userId}`)
  }
  
  const handleViewReservations = (userId: string) => {
    router.push(`/staff/customers/reservations?customerId=${userId}`)
  }
  
  const handleEditCustomer = (userId: string) => {
    // TODO: Implement edit customer modal or navigate to edit page
    toast.info("Chức năng chỉnh sửa đang được phát triển")
  }
  
  const handleGiftPoints = (userId: string) => {
    // TODO: Implement gift points modal
    toast.info("Chức năng tặng điểm đang được phát triển")
  }
  
  const handleDeleteCustomer = (userId: string) => {
    // TODO: Implement delete confirmation modal
    toast.info("Chức năng xóa khách hàng đang được phát triển")
  }
  
  // Loading state
  if (isLoading) {
    return (
      <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <Skeleton className="h-8 w-64 mb-2" />
            <Skeleton className="h-4 w-96" />
          </div>
          <Skeleton className="h-10 w-40" />
        </div>
        
        {/* Filters */}
        <div className="flex gap-4">
          <Skeleton className="h-10 flex-1" />
          <Skeleton className="h-10 w-32" />
          <Skeleton className="h-10 w-32" />
        </div>
        
        {/* Statistics */}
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
        
        {/* Customer list skeleton */}
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-64" />
          </CardHeader>
          <CardContent className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-32 w-full" />
            ))}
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
            Không thể tải danh sách khách hàng. Vui lòng thử lại.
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
          <h1 className="text-3xl font-bold tracking-tight">Quản lý khách hàng</h1>
          <p className="text-muted-foreground">
            Quản lý thông tin khách hàng và chương trình khách hàng thân thiết
          </p>
        </div>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Thêm khách hàng mới
        </Button>
      </div>

      {/* Filters */}
      <div className="flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Tìm kiếm theo tên, email, số điện thoại..."
            className="pl-8"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Select value={levelFilter} onValueChange={setLevelFilter}>
          <SelectTrigger className="w-[180px]">
            <Filter className="mr-2 h-4 w-4" />
            <SelectValue placeholder="Lọc theo hạng" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tất cả hạng</SelectItem>
            <SelectItem value="vip">VIP</SelectItem>
            <SelectItem value="gold">Gold</SelectItem>
            <SelectItem value="silver">Silver</SelectItem>
            <SelectItem value="bronze">Bronze</SelectItem>
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[180px]">
            <Filter className="mr-2 h-4 w-4" />
            <SelectValue placeholder="Lọc theo trạng thái" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tất cả trạng thái</SelectItem>
            <SelectItem value="active">Hoạt động</SelectItem>
            <SelectItem value="inactive">Không hoạt động</SelectItem>
            <SelectItem value="blocked">Bị chặn</SelectItem>
          </SelectContent>
        </Select>
        <Button variant="outline" onClick={handleRefresh}>
          <RefreshCcw className="h-4 w-4" />
        </Button>
      </div>

      {/* Statistics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tổng khách hàng</CardTitle>
            <UserCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statistics.totalCustomers.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              {filteredUsers.length !== statistics.totalCustomers && 
                `${filteredUsers.length} đang hiển thị`
              }
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Khách hàng VIP</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statistics.vipCustomers}</div>
            <p className="text-xs text-muted-foreground">
              {statistics.totalCustomers > 0 
                ? `${((statistics.vipCustomers / statistics.totalCustomers) * 100).toFixed(1)}%` 
                : "0%"
              } tổng số khách
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Chi tiêu trung bình</CardTitle>
            <Gift className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(statistics.avgSpending)}
            </div>
            <p className="text-xs text-muted-foreground">Trên mỗi khách hàng</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tỷ lệ quay lại</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statistics.returnRate}%</div>
            <p className="text-xs text-muted-foreground">Khách hàng hoạt động</p>
          </CardContent>
        </Card>
      </div>

      {/* Customers List */}
      <Card>
        <CardHeader>
          <CardTitle>Danh sách khách hàng</CardTitle>
          <CardDescription>
            Quản lý thông tin chi tiết từng khách hàng
          </CardDescription>
        </CardHeader>
        <CardContent>
          {filteredUsers.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <UserCheck className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">
                {searchTerm || levelFilter !== "all" || statusFilter !== "all"
                  ? "Không tìm thấy khách hàng"
                  : "Chưa có khách hàng"
                }
              </h3>
              <p className="text-sm text-muted-foreground mb-4">
                {searchTerm || levelFilter !== "all" || statusFilter !== "all"
                  ? "Thử thay đổi bộ lọc hoặc tìm kiếm"
                  : "Bắt đầu bằng cách thêm khách hàng đầu tiên"
                }
              </p>
              {(searchTerm || levelFilter !== "all" || statusFilter !== "all") && (
                <Button
                  variant="outline"
                  onClick={() => {
                    setSearchTerm("")
                    setLevelFilter("all")
                    setStatusFilter("all")
                  }}
                >
                  Xóa bộ lọc
                </Button>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {filteredUsers.map((customer: any) => {
                const levelBadge = getMembershipBadge(customer.membershipLevel || "bronze")
                const statusBadge = getStatusBadge(customer.status || "active")
                
                return (
                  <div
                    key={customer.id}
                    className="flex items-start gap-4 p-4 border rounded-lg hover:bg-accent/50 transition-colors"
                  >
                    {/* Avatar */}
                    <Avatar className="h-12 w-12">
                      <AvatarImage src={customer.profilePictureUrl} alt={customer.fullName} />
                      <AvatarFallback>
                        {customer.fullName?.split(" ").map((n: string) => n[0]).join("").toUpperCase() || "U"}
                      </AvatarFallback>
                    </Avatar>

                    {/* Customer Info */}
                    <div className="flex-1 space-y-1">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-medium">{customer.fullName || "Chưa có tên"}</h3>
                          {customer.address && (
                            <p className="text-sm text-muted-foreground flex items-center gap-1">
                              <MapPin className="h-3 w-3" />
                              {customer.address}
                            </p>
                          )}
                        </div>
                      </div>
                      
                      {/* Badges */}
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge variant="secondary" className={levelBadge.className}>
                          {levelBadge.label}
                        </Badge>
                        <Badge variant="secondary" className={statusBadge.className}>
                          {statusBadge.label}
                        </Badge>
                        {customer.loyaltyPoints !== undefined && (
                          <div className="flex items-center gap-1 text-sm text-muted-foreground">
                            <Gift className="h-3 w-3" />
                            <span>{customer.loyaltyPoints} điểm</span>
                          </div>
                        )}
                      </div>

                      {/* Statistics */}
                      <div className="grid grid-cols-3 gap-4 pt-2">
                        <div>
                          <p className="text-xs text-muted-foreground">Tổng đơn hàng</p>
                          <p className="text-sm font-medium">{customer.totalOrders || 0} đơn</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Tổng chi tiêu</p>
                          <p className="text-sm font-medium">
                            {formatCurrency(customer.totalSpent || 0)}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Lần cuối ghé thăm</p>
                          <p className="text-sm font-medium">
                            {customer.lastVisit 
                              ? new Date(customer.lastVisit).toLocaleDateString("vi-VN")
                              : "Chưa có"
                            }
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Contact & Actions */}
                    <div className="flex items-center gap-2">
                      {customer.phoneNumber && (
                        <Button variant="ghost" size="sm" asChild>
                          <a href={`tel:${customer.phoneNumber}`}>
                            <Phone className="h-4 w-4 mr-2" />
                            {customer.phoneNumber}
                          </a>
                        </Button>
                      )}
                      {customer.email && (
                        <Button variant="ghost" size="sm" asChild>
                          <a href={`mailto:${customer.email}`}>
                            <Mail className="h-4 w-4" />
                          </a>
                        </Button>
                      )}
                      
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleViewProfile(customer.id)}>
                            <Eye className="mr-2 h-4 w-4" />
                            Xem hồ sơ
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleEditCustomer(customer.id)}>
                            <Edit className="mr-2 h-4 w-4" />
                            Chỉnh sửa thông tin
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleViewReservations(customer.id)}>
                            <Calendar className="mr-2 h-4 w-4" />
                            Xem đặt bàn
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleGiftPoints(customer.id)}>
                            <Gift className="mr-2 h-4 w-4" />
                            Tặng điểm thưởng
                          </DropdownMenuItem>
                          <DropdownMenuItem 
                            onClick={() => handleDeleteCustomer(customer.id)}
                            className="text-red-600"
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Xóa khách hàng
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

