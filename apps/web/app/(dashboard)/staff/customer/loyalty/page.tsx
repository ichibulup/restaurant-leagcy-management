"use client"

import { useState, useMemo } from "react"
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
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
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
  Users,
  Gift,
  Award,
  TrendingUp,
  DollarSign,
  RefreshCcw,
  AlertCircle,
  Plus,
  Minus,
  Eye,
  Phone,
  Mail,
  History,
  Sparkles,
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
      return (
        <Badge className="bg-purple-100 text-purple-800">
          <Award className="w-3 h-3 mr-1" />
          VIP
        </Badge>
      )
    case "gold":
      return (
        <Badge className="bg-yellow-100 text-yellow-800">
          <Award className="w-3 h-3 mr-1" />
          Gold
        </Badge>
      )
    case "silver":
      return (
        <Badge className="bg-gray-100 text-gray-800">
          <Award className="w-3 h-3 mr-1" />
          Silver
        </Badge>
      )
    case "bronze":
      return (
        <Badge className="bg-orange-100 text-orange-800">
          <Award className="w-3 h-3 mr-1" />
          Bronze
        </Badge>
      )
    default:
      return (
        <Badge variant="outline">
          <Award className="w-3 h-3 mr-1" />
          Thường
        </Badge>
      )
  }
}

export default function LoyaltyProgramPage() {
  // API Integration
  const { data: users = [], isLoading, error, refetch } = useGetAllUsersQuery()

  // State
  const [searchTerm, setSearchTerm] = useState("")
  const [tierFilter, setTierFilter] = useState("all")
  const [selectedCustomer, setSelectedCustomer] = useState<any>(null)
  const [isAdjustPointsDialogOpen, setIsAdjustPointsDialogOpen] = useState(false)
  const [adjustmentType, setAdjustmentType] = useState<"add" | "subtract">("add")
  const [pointsAmount, setPointsAmount] = useState(0)
  const [adjustmentReason, setAdjustmentReason] = useState("")

  // Computed Values
  const filteredCustomers = useMemo(() => {
    return users.filter((user: any) => {
      const matchesSearch =
        user.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.phone?.includes(searchTerm)

      const matchesTier =
        tierFilter === "all" || user.loyaltyTier?.toLowerCase() === tierFilter

      return matchesSearch && matchesTier
    })
  }, [users, searchTerm, tierFilter])

  const statistics = useMemo(() => {
    const totalCustomers = users.length
    const totalPoints = users.reduce((sum: number, u: any) => sum + (u.loyaltyPoints || 0), 0)
    const vipCount = users.filter((u: any) => u.loyaltyTier?.toLowerCase() === "vip").length
    const goldCount = users.filter((u: any) => u.loyaltyTier?.toLowerCase() === "gold").length
    const silverCount = users.filter((u: any) => u.loyaltyTier?.toLowerCase() === "silver").length
    const bronzeCount = users.filter((u: any) => u.loyaltyTier?.toLowerCase() === "bronze").length
    const avgPoints = totalCustomers > 0 ? totalPoints / totalCustomers : 0

    return {
      totalCustomers,
      totalPoints,
      vipCount,
      goldCount,
      silverCount,
      bronzeCount,
      avgPoints,
    }
  }, [users])

  // Handlers
  const handleRefresh = () => {
    refetch()
  }

  const handleAdjustPoints = (customer: any) => {
    setSelectedCustomer(customer)
    setIsAdjustPointsDialogOpen(true)
  }

  const handleSaveAdjustment = () => {
    // TODO: Implement API call to adjust points
    console.log("Adjusting points:", {
      customer: selectedCustomer,
      type: adjustmentType,
      amount: pointsAmount,
      reason: adjustmentReason,
    })
    setIsAdjustPointsDialogOpen(false)
    setSelectedCustomer(null)
    setPointsAmount(0)
    setAdjustmentReason("")
  }

  // Loading State
  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <Skeleton className="h-9 w-64" />
            <Skeleton className="h-5 w-96" />
          </div>
          <Skeleton className="h-10 w-28" />
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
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
            <Skeleton className="h-6 w-48" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-64 w-full" />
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
            <h1 className="text-3xl font-bold tracking-tight">Chương trình khách hàng thân thiết</h1>
            <p className="text-muted-foreground">Quản lý điểm thưởng và ưu đãi khách hàng</p>
          </div>
        </div>

        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Không thể tải dữ liệu chương trình khách hàng thân thiết. Vui lòng thử lại sau.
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
          <h1 className="text-3xl font-bold tracking-tight">Chương trình khách hàng thân thiết</h1>
          <p className="text-muted-foreground">Quản lý điểm thưởng và ưu đãi khách hàng</p>
        </div>
        <Button onClick={handleRefresh} variant="outline" size="sm">
          <RefreshCcw className="mr-2 h-4 w-4" />
          Làm mới
        </Button>
      </div>

      {/* Statistics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tổng khách hàng</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statistics.totalCustomers}</div>
            <p className="text-xs text-muted-foreground">Thành viên chương trình</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tổng điểm</CardTitle>
            <Gift className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statistics.totalPoints.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Điểm đang lưu hành</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">VIP & Gold</CardTitle>
            <Award className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {statistics.vipCount + statistics.goldCount}
            </div>
            <p className="text-xs text-muted-foreground">
              VIP: {statistics.vipCount} | Gold: {statistics.goldCount}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">TB điểm/KH</CardTitle>
            <TrendingUp className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{Math.round(statistics.avgPoints)}</div>
            <p className="text-xs text-muted-foreground">Trung bình</p>
          </CardContent>
        </Card>
      </div>

      {/* Loyalty Tiers Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5" />
            Phân bổ hạng thành viên
          </CardTitle>
          <CardDescription>Số lượng khách hàng theo từng hạng</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
            <Card className="border-purple-200">
              <CardHeader className="pb-2">
                <div className="flex items-center gap-2">
                  <Award className="h-4 w-4 text-purple-600" />
                  <CardTitle className="text-sm">VIP</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-purple-600">
                  {statistics.vipCount}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {statistics.totalCustomers > 0
                    ? ((statistics.vipCount / statistics.totalCustomers) * 100).toFixed(1)
                    : 0}
                  % tổng số
                </p>
              </CardContent>
            </Card>

            <Card className="border-yellow-200">
              <CardHeader className="pb-2">
                <div className="flex items-center gap-2">
                  <Award className="h-4 w-4 text-yellow-600" />
                  <CardTitle className="text-sm">Gold</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-yellow-600">
                  {statistics.goldCount}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {statistics.totalCustomers > 0
                    ? ((statistics.goldCount / statistics.totalCustomers) * 100).toFixed(1)
                    : 0}
                  % tổng số
                </p>
              </CardContent>
            </Card>

            <Card className="border-gray-200">
              <CardHeader className="pb-2">
                <div className="flex items-center gap-2">
                  <Award className="h-4 w-4 text-gray-600" />
                  <CardTitle className="text-sm">Silver</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-gray-600">
                  {statistics.silverCount}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {statistics.totalCustomers > 0
                    ? ((statistics.silverCount / statistics.totalCustomers) * 100).toFixed(1)
                    : 0}
                  % tổng số
                </p>
              </CardContent>
            </Card>

            <Card className="border-orange-200">
              <CardHeader className="pb-2">
                <div className="flex items-center gap-2">
                  <Award className="h-4 w-4 text-orange-600" />
                  <CardTitle className="text-sm">Bronze</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-orange-600">
                  {statistics.bronzeCount}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {statistics.totalCustomers > 0
                    ? ((statistics.bronzeCount / statistics.totalCustomers) * 100).toFixed(1)
                    : 0}
                  % tổng số
                </p>
              </CardContent>
            </Card>

            <Card className="border-slate-200">
              <CardHeader className="pb-2">
                <div className="flex items-center gap-2">
                  <Award className="h-4 w-4 text-slate-600" />
                  <CardTitle className="text-sm">Thường</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-slate-600">
                  {statistics.totalCustomers -
                    statistics.vipCount -
                    statistics.goldCount -
                    statistics.silverCount -
                    statistics.bronzeCount}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {statistics.totalCustomers > 0
                    ? (
                        ((statistics.totalCustomers -
                          statistics.vipCount -
                          statistics.goldCount -
                          statistics.silverCount -
                          statistics.bronzeCount) /
                          statistics.totalCustomers) *
                        100
                      ).toFixed(1)
                    : 0}
                  % tổng số
                </p>
              </CardContent>
            </Card>
          </div>
        </CardContent>
      </Card>

      {/* Customer Loyalty Management */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Quản lý điểm thưởng khách hàng
          </CardTitle>
          <CardDescription>Điều chỉnh điểm và xem thông tin khách hàng</CardDescription>
        </CardHeader>
        <CardContent>
          {/* Filters */}
          <div className="flex items-center gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Tìm kiếm khách hàng..."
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
          </div>

          {/* Customer Table */}
          {filteredCustomers.length === 0 ? (
            <div className="text-center py-12">
              <Users className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">Không tìm thấy khách hàng</h3>
              <p className="text-sm text-muted-foreground">
                {searchTerm || tierFilter !== "all"
                  ? "Thử thay đổi bộ lọc tìm kiếm"
                  : "Chưa có khách hàng nào trong hệ thống"}
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Khách hàng</TableHead>
                  <TableHead>Liên hệ</TableHead>
                  <TableHead>Hạng</TableHead>
                  <TableHead>Điểm hiện tại</TableHead>
                  <TableHead>Tổng chi tiêu</TableHead>
                  <TableHead>Ngày tham gia</TableHead>
                  <TableHead>Hành động</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCustomers.map((customer: any) => (
                  <TableRow key={customer.userId}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar>
                          <AvatarFallback>
                            {customer.username
                              ?.split(" ")
                              .map((n: string) => n.charAt(0))
                              .join("")
                              .toUpperCase() || "?"}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium">{customer.username || "Chưa có tên"}</p>
                          <p className="text-sm text-muted-foreground">ID: {customer.userId}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1 text-sm">
                        <div className="flex items-center gap-1 text-muted-foreground">
                          <Phone className="h-3 w-3" />
                          <span>{customer.phone || "-"}</span>
                        </div>
                        <div className="flex items-center gap-1 text-muted-foreground">
                          <Mail className="h-3 w-3" />
                          <span className="truncate max-w-[150px]">
                            {customer.email || "-"}
                          </span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{getTierBadge(customer.loyaltyTier || "")}</TableCell>
                    <TableCell>
                      <div className="font-semibold flex items-center gap-1">
                        <Gift className="h-4 w-4 text-green-600" />
                        {(customer.loyaltyPoints || 0).toLocaleString()}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="font-semibold flex items-center gap-1">
                        <DollarSign className="h-4 w-4 text-blue-600" />
                        {formatCurrency(customer.totalSpent || 0)}
                      </div>
                    </TableCell>
                    <TableCell>{formatDate(customer.createdAt)}</TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleAdjustPoints(customer)}
                        >
                          <Gift className="h-3 w-3 mr-1" />
                          Điều chỉnh
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            (window.location.href = `/staff/customers/profile/${customer.userId}`)
                          }
                        >
                          <Eye className="h-3 w-3 mr-1" />
                          Xem
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Adjust Points Dialog */}
      <Dialog open={isAdjustPointsDialogOpen} onOpenChange={setIsAdjustPointsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Điều chỉnh điểm thưởng</DialogTitle>
            <DialogDescription>
              Thêm hoặc trừ điểm cho khách hàng{" "}
              <span className="font-semibold">{selectedCustomer?.username}</span>
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="p-4 bg-muted rounded-lg">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Điểm hiện tại:</span>
                <span className="text-lg font-bold">
                  {(selectedCustomer?.loyaltyPoints || 0).toLocaleString()}
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Loại điều chỉnh</Label>
              <Select
                value={adjustmentType}
                onValueChange={(value: "add" | "subtract") => setAdjustmentType(value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="add">
                    <div className="flex items-center gap-2">
                      <Plus className="h-4 w-4 text-green-600" />
                      Cộng điểm
                    </div>
                  </SelectItem>
                  <SelectItem value="subtract">
                    <div className="flex items-center gap-2">
                      <Minus className="h-4 w-4 text-red-600" />
                      Trừ điểm
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="points">Số điểm</Label>
              <Input
                id="points"
                type="number"
                value={pointsAmount}
                onChange={(e) => setPointsAmount(parseInt(e.target.value) || 0)}
                placeholder="Nhập số điểm..."
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="reason">Lý do</Label>
              <Textarea
                id="reason"
                value={adjustmentReason}
                onChange={(e) => setAdjustmentReason(e.target.value)}
                placeholder="Nhập lý do điều chỉnh..."
                rows={3}
              />
            </div>

            {pointsAmount > 0 && (
              <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Điểm sau điều chỉnh:</span>
                  <span className="text-lg font-bold text-blue-600">
                    {(
                      (selectedCustomer?.loyaltyPoints || 0) +
                      (adjustmentType === "add" ? pointsAmount : -pointsAmount)
                    ).toLocaleString()}
                  </span>
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setIsAdjustPointsDialogOpen(false)
                setSelectedCustomer(null)
                setPointsAmount(0)
                setAdjustmentReason("")
              }}
            >
              Hủy
            </Button>
            <Button
              onClick={handleSaveAdjustment}
              disabled={pointsAmount <= 0 || !adjustmentReason}
            >
              {adjustmentType === "add" ? (
                <>
                  <Plus className="mr-2 h-4 w-4" />
                  Cộng điểm
                </>
              ) : (
                <>
                  <Minus className="mr-2 h-4 w-4" />
                  Trừ điểm
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
