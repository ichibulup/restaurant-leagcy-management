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
import { Skeleton } from "@/components/ui/skeleton"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  Search,
  Users,
  Star,
  TrendingUp,
  Gift,
  ShoppingBag,
  Eye,
  RefreshCcw,
  AlertCircle,
  User,
  Phone,
  Mail,
  Calendar,
  Award,
  DollarSign
} from "lucide-react"
import { useGetAllUsersQuery } from "@/state/api"

// Helper functions
const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(amount)
}

const formatDate = (date: string | Date) => {
  return new Date(date).toLocaleDateString("vi-VN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  })
}

const getTierBadge = (tier: string) => {
  switch (tier?.toLowerCase()) {
    case "vip":
      return <Badge className="bg-purple-100 text-purple-800"><Award className="w-3 h-3 mr-1" />VIP</Badge>
    case "gold":
      return <Badge className="bg-yellow-100 text-yellow-800"><Award className="w-3 h-3 mr-1" />Gold</Badge>
    case "silver":
      return <Badge className="bg-gray-100 text-gray-800"><Award className="w-3 h-3 mr-1" />Silver</Badge>
    case "bronze":
      return <Badge className="bg-orange-100 text-orange-800"><Award className="w-3 h-3 mr-1" />Bronze</Badge>
    default:
      return <Badge variant="outline"><Award className="w-3 h-3 mr-1" />Thường</Badge>
  }
}

export default function CustomerProfileOverviewPage() {
  // API Integration
  const { data: users = [], isLoading, error, refetch } = useGetAllUsersQuery()

  // State
  const [searchTerm, setSearchTerm] = useState("")
  const [tierFilter, setTierFilter] = useState("all")
  const [sortBy, setSortBy] = useState("recent")

  // Computed Values
  const filteredCustomers = useMemo(() => {
    let filtered = users.filter((user: any) => {
      const matchesSearch =
        user.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.phone?.includes(searchTerm)

      const matchesTier = tierFilter === "all" || user.loyaltyTier?.toLowerCase() === tierFilter

      return matchesSearch && matchesTier
    })

    // Sort
    if (sortBy === "recent") {
      filtered = filtered.sort((a: any, b: any) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
    } else if (sortBy === "points") {
      filtered = filtered.sort((a: any, b: any) => 
        (b.loyaltyPoints || 0) - (a.loyaltyPoints || 0)
      )
    } else if (sortBy === "orders") {
      filtered = filtered.sort((a: any, b: any) => 
        (b.totalOrders || 0) - (a.totalOrders || 0)
      )
    } else if (sortBy === "spending") {
      filtered = filtered.sort((a: any, b: any) => 
        (b.totalSpent || 0) - (a.totalSpent || 0)
      )
    }

    return filtered
  }, [users, searchTerm, tierFilter, sortBy])

  const statistics = useMemo(() => {
    const totalCustomers = users.length
    const vipCustomers = users.filter((u: any) => u.loyaltyTier?.toLowerCase() === "vip").length
    const goldCustomers = users.filter((u: any) => u.loyaltyTier?.toLowerCase() === "gold").length
    const totalPoints = users.reduce((sum: number, u: any) => sum + (u.loyaltyPoints || 0), 0)
    const avgPointsPerCustomer = totalCustomers > 0 ? totalPoints / totalCustomers : 0

    return {
      totalCustomers,
      vipCustomers,
      goldCustomers,
      totalPoints,
      avgPointsPerCustomer,
    }
  }, [users])

  // Handlers
  const handleRefresh = () => {
    refetch()
  }

  // Loading State
  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <Skeleton className="h-9 w-48" />
            <Skeleton className="h-5 w-96" />
          </div>
          <Skeleton className="h-10 w-28" />
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
          {[...Array(5)].map((_, i) => (
            <Card key={i}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-4" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-20 mb-2" />
                <Skeleton className="h-4 w-32" />
              </CardContent>
            </Card>
          ))}
        </div>

        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-48 mb-2" />
            <Skeleton className="h-4 w-64" />
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-4">
              <Skeleton className="h-10 flex-1" />
              <Skeleton className="h-10 w-48" />
              <Skeleton className="h-10 w-48" />
            </div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {[...Array(6)].map((_, i) => (
                <Skeleton key={i} className="h-48" />
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Error State
  if (error) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Hồ sơ khách hàng</h1>
            <p className="text-muted-foreground">
              Quản lý và xem thông tin khách hàng
            </p>
          </div>
        </div>

        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Không thể tải danh sách khách hàng. Vui lòng thử lại sau.
          </AlertDescription>
        </Alert>

        <div className="flex justify-center">
          <Button onClick={handleRefresh} variant="outline">
            <RefreshCcw className="mr-2 h-4 w-4" />
            Thử lại
          </Button>
        </div>
      </div>
    )
  }

  // Success State
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Hồ sơ khách hàng</h1>
          <p className="text-muted-foreground">
            Quản lý và xem thông tin khách hàng
          </p>
        </div>
        <Button onClick={handleRefresh} variant="outline" size="sm">
          <RefreshCcw className="mr-2 h-4 w-4" />
          Làm mới
        </Button>
      </div>

      {/* Statistics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tổng khách hàng</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statistics.totalCustomers}</div>
            <p className="text-xs text-muted-foreground">Tất cả khách hàng</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">VIP</CardTitle>
            <Award className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">{statistics.vipCustomers}</div>
            <p className="text-xs text-muted-foreground">Khách hàng VIP</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Gold</CardTitle>
            <Award className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{statistics.goldCustomers}</div>
            <p className="text-xs text-muted-foreground">Khách hàng Gold</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tổng điểm</CardTitle>
            <Gift className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statistics.totalPoints.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Điểm tích lũy</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">TB điểm/KH</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{Math.round(statistics.avgPointsPerCustomer)}</div>
            <p className="text-xs text-muted-foreground">Trung bình</p>
          </CardContent>
        </Card>
      </div>

      {/* Customer List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Danh sách khách hàng
          </CardTitle>
          <CardDescription>
            Tìm kiếm và xem chi tiết hồ sơ khách hàng
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Filters */}
          <div className="flex items-center gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Tìm kiếm theo tên, email, SĐT..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8"
              />
            </div>

            <Select value={tierFilter} onValueChange={setTierFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Hạng thành viên" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả hạng</SelectItem>
                <SelectItem value="vip">VIP</SelectItem>
                <SelectItem value="gold">Gold</SelectItem>
                <SelectItem value="silver">Silver</SelectItem>
                <SelectItem value="bronze">Bronze</SelectItem>
              </SelectContent>
            </Select>

            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Sắp xếp" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="recent">Mới nhất</SelectItem>
                <SelectItem value="points">Điểm cao nhất</SelectItem>
                <SelectItem value="orders">Đơn hàng nhiều nhất</SelectItem>
                <SelectItem value="spending">Chi tiêu nhiều nhất</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Customer Cards */}
          {filteredCustomers.length === 0 ? (
            <div className="text-center py-12">
              <Users className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">Không tìm thấy khách hàng</h3>
              <p className="text-sm text-muted-foreground mb-4">
                {searchTerm || tierFilter !== "all"
                  ? "Thử thay đổi bộ lọc tìm kiếm"
                  : "Chưa có khách hàng nào trong hệ thống"}
              </p>
              {(searchTerm || tierFilter !== "all") && (
                <Button
                  variant="outline"
                  onClick={() => {
                    setSearchTerm("")
                    setTierFilter("all")
                  }}
                >
                  Xóa bộ lọc
                </Button>
              )}
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredCustomers.map((customer: any) => (
                <Card key={customer.userId} className="hover:shadow-lg transition-shadow">
                  <CardHeader className="pb-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-12 w-12">
                          <AvatarFallback className="text-lg">
                            {customer.username
                              ?.split(" ")
                              .map((n: string) => n.charAt(0))
                              .join("")
                              .toUpperCase() || "?"}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <CardTitle className="text-base">{customer.username || "Chưa có tên"}</CardTitle>
                          <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                            <User className="h-3 w-3" />
                            <span>ID: {customer.userId}</span>
                          </div>
                        </div>
                      </div>
                      {getTierBadge(customer.loyaltyTier || "")}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Mail className="h-3 w-3" />
                        <span className="truncate">{customer.email || "Chưa có email"}</span>
                      </div>
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Phone className="h-3 w-3" />
                        <span>{customer.phone || "Chưa có SĐT"}</span>
                      </div>
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Calendar className="h-3 w-3" />
                        <span>Tham gia: {formatDate(customer.createdAt)}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-3 border-t">
                      <div className="text-center">
                        <div className="flex items-center justify-center gap-1 text-sm font-semibold">
                          <Gift className="h-3 w-3 text-green-600" />
                          <span>{customer.loyaltyPoints || 0}</span>
                        </div>
                        <div className="text-xs text-muted-foreground">Điểm</div>
                      </div>
                      <div className="text-center">
                        <div className="flex items-center justify-center gap-1 text-sm font-semibold">
                          <ShoppingBag className="h-3 w-3 text-blue-600" />
                          <span>{customer.totalOrders || 0}</span>
                        </div>
                        <div className="text-xs text-muted-foreground">Đơn hàng</div>
                      </div>
                    </div>

                    {customer.totalSpent && customer.totalSpent > 0 && (
                      <div className="flex items-center justify-between pt-2 border-t text-sm">
                        <span className="text-muted-foreground">Tổng chi tiêu:</span>
                        <span className="font-semibold flex items-center gap-1">
                          <DollarSign className="h-3 w-3" />
                          {formatCurrency(customer.totalSpent)}
                        </span>
                      </div>
                    )}

                    {customer.lastOrderDate && (
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Đơn gần nhất:</span>
                        <span className="text-xs">{formatDate(customer.lastOrderDate)}</span>
                      </div>
                    )}

                    <Link href={`/staff/customers/profile/${customer.userId}`}>
                      <Button className="w-full" size="sm" variant="outline">
                        <Eye className="mr-2 h-4 w-4" />
                        Xem chi tiết
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
