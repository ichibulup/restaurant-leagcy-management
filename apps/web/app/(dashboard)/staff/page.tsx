"use client"

import { useMemo } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { 
  ClipboardList, 
  QrCode, 
  CreditCard, 
  User, 
  Clock, 
  CheckCircle, 
  AlertCircle,
  RefreshCcw,
  TrendingUp,
  Users,
  DollarSign
} from "lucide-react"
import Link from "next/link"
import {
  useGetMeQuery,
  useGetAllOrdersQuery,
  useGetAllTablesQuery,
  // useGetTasksQuery
} from "@/state/api"

// Helper function for Vietnamese relative time
const getRelativeTime = (date: string) => {
  const now = new Date()
  const targetDate = new Date(date)
  const diffMs = now.getTime() - targetDate.getTime()
  const diffMins = Math.floor(diffMs / (1000 * 60))
  
  if (diffMins < 1) return "Vừa xong"
  if (diffMins < 60) return `${diffMins} phút trước`
  const diffHours = Math.floor(diffMins / 60)
  if (diffHours < 24) return `${diffHours} giờ trước`
  const diffDays = Math.floor(diffHours / 24)
  return `${diffDays} ngày trước`
}

// Status helper
const getStatusBadge = (status: string) => {
  const statusMap: Record<string, { label: string; variant: "default" | "secondary" | "outline" | "destructive" }> = {
    pending: { label: "Chờ xử lý", variant: "secondary" },
    preparing: { label: "Đang chuẩn bị", variant: "default" },
    ready: { label: "Sẵn sàng", variant: "default" },
    served: { label: "Đã phục vụ", variant: "outline" },
    completed: { label: "Hoàn thành", variant: "outline" },
    cancelled: { label: "Đã hủy", variant: "destructive" }
  }
  return statusMap[status] || { label: status, variant: "secondary" as const }
}

// Format currency
const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount)
}

export default function StaffDashboard() {
  // API Hooks
  const { data: user, isLoading: isLoadingUser, error: userError, refetch: refetchUser } = useGetMeQuery()
  const { data: orders = [], isLoading: isLoadingOrders, error: ordersError, refetch: refetchOrders } = useGetAllOrdersQuery()
  const { data: tables = [], isLoading: isLoadingTables, error: tablesError, refetch: refetchTables } = useGetAllTablesQuery()
  // const { data: tasks = [], isLoading: isLoadingTasks, error: tasksError, refetch: refetchTasks } = useGetTasksQuery()

  const isLoading = isLoadingUser || isLoadingOrders || isLoadingTables // || isLoadingTasks
  const error = userError || ordersError || tablesError // || tasksError

  // Calculate statistics
  const stats = useMemo(() => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    // Today's orders
    const todayOrders = orders.filter((order: any) => {
      const orderDate = new Date(order.createdAt)
      return orderDate >= today
    })

    // Active tables (occupied)
    const activeTables = tables.filter((table: any) => table.status === 'occupied' || table.status === 'reserved')

    // Today's revenue
    const todayRevenue = todayOrders.reduce((sum: number, order: any) => {
      if (order.status === 'completed' || order.status === 'paid') {
        return sum + (order.totalAmount || 0)
      }
      return sum
    }, 0)

    // Work hours calculation (mock for now - would come from attendance API)
    const workHours = 6.5

    return [
      { 
        title: "Đơn hàng hôm nay", 
        value: todayOrders.length.toString(), 
        icon: ClipboardList, 
        change: `${todayOrders.length} đơn`,
        color: "text-blue-600"
      },
      { 
        title: "Bàn đang phục vụ", 
        value: activeTables.length.toString(), 
        icon: QrCode, 
        change: `${tables.length} tổng`,
        color: "text-green-600"
      },
      { 
        title: "Doanh thu ca", 
        value: formatCurrency(todayRevenue), 
        icon: CreditCard, 
        change: `${todayOrders.filter((o: any) => o.status === 'completed').length} hoàn thành`,
        color: "text-purple-600"
      },
      { 
        title: "Giờ làm việc", 
        value: `${workHours}h`, 
        icon: Clock, 
        change: "Ca hiện tại",
        color: "text-orange-600"
      },
    ]
  }, [orders, tables])

  // Recent orders (last 5 from today)
  const recentOrders = useMemo(() => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    return orders
      .filter((order: any) => {
        const orderDate = new Date(order.createdAt)
        return orderDate >= today
      })
      .sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5)
      .map((order: any) => ({
        id: order.orderCode || order.id,
        table: order.table?.number ? `Bàn ${order.table.number}` : 'Mang về',
        items: order.orderMenuItems?.slice(0, 2).map((item: any) => item.menuItem?.name).join(', ') || 'Đơn hàng',
        status: order.status,
        time: getRelativeTime(order.createdAt),
        orderId: order.id
      }))
  }, [orders])

  // Pending tasks (high priority first)
  // const pendingTasks = useMemo(() => {
  //   return tasks
  //     .filter((task: any) => task.status !== 'completed')
  //     .sort((a: any, b: any) => {
  //       const priorityOrder: Record<string, number> = { high: 0, medium: 1, low: 2 }
  //       return priorityOrder[a.priority] - priorityOrder[b.priority]
  //     })
  //     .slice(0, 5)
  //     .map((task: any) => ({
  //       task: task.title || task.description,
  //       priority: task.priority,
  //       time: getRelativeTime(task.createdAt),
  //       id: task.id
  //     }))
  // }, [tasks])

  const handleRefresh = () => {
    refetchUser()
    refetchOrders()
    refetchTables()
    // refetchTasks()
  }

  // Loading state
  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <Skeleton className="h-9 w-64 mb-2" />
          <Skeleton className="h-5 w-96" />
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i}>
              <CardHeader className="pb-2">
                <Skeleton className="h-4 w-32" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-24 mb-2" />
                <Skeleton className="h-3 w-20" />
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <Skeleton className="h-6 w-40" />
              <Skeleton className="h-4 w-32 mt-2" />
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-16 w-full" />
                ))}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <Skeleton className="h-6 w-40" />
              <Skeleton className="h-4 w-32 mt-2" />
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-16 w-full" />
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  // Error state
  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
        <AlertCircle className="h-16 w-16 text-destructive" />
        <h2 className="text-2xl font-bold">Không thể tải dữ liệu</h2>
        <p className="text-muted-foreground text-center max-w-md">
          Đã xảy ra lỗi khi tải thông tin dashboard. Vui lòng thử lại sau.
        </p>
        <Button onClick={handleRefresh}>
          <RefreshCcw className="h-4 w-4 mr-2" />
          Thử lại
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold">Dashboard Nhân viên</h2>
          <p className="text-muted-foreground">
            Chào mừng trở lại, {user?.fullName || user?.username}! Đây là tổng quan ca làm việc của bạn.
          </p>
        </div>
        <Button onClick={handleRefresh} variant="outline">
          <RefreshCcw className="h-4 w-4 mr-2" />
          Làm mới
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, index) => (
          <Card key={index}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground">{stat.change}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Recent Orders */}
        <Card>
          <CardHeader>
            <CardTitle>Đơn hàng gần đây</CardTitle>
            <CardDescription>
              Các đơn hàng bạn đang xử lý
            </CardDescription>
          </CardHeader>
          <CardContent>
            {recentOrders.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <ClipboardList className="h-12 w-12 text-muted-foreground mb-2" />
                <p className="text-sm text-muted-foreground">Chưa có đơn hàng nào hôm nay</p>
              </div>
            ) : (
              <>
                <div className="space-y-4">
                  {recentOrders.map((order) => (
                    <div key={order.id} className="flex items-center justify-between p-3 rounded-lg border">
                      <div className="flex items-center space-x-3">
                        <div className="flex flex-col">
                          <span className="font-medium">{order.table}</span>
                          <span className="text-sm text-muted-foreground line-clamp-1">{order.items}</span>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge variant={getStatusBadge(order.status).variant}>
                          {getStatusBadge(order.status).label}
                        </Badge>
                        <span className="text-xs text-muted-foreground">{order.time}</span>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-4">
                  <Button asChild className="w-full">
                    <Link href="/dashboard/staff/orders">Xem tất cả đơn hàng</Link>
                  </Button>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Tasks */}
        <Card>
          <CardHeader>
            <CardTitle>Công việc cần làm</CardTitle>
            <CardDescription>
              Danh sách nhiệm vụ được giao
            </CardDescription>
          </CardHeader>
          <CardContent>
            {/* {pendingTasks.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <CheckCircle className="h-12 w-12 text-green-500 mb-2" />
                <p className="text-sm text-muted-foreground">Bạn đã hoàn thành tất cả công việc!</p>
              </div>
            ) : (
              <>
                <div className="space-y-4">
                  {pendingTasks.map((task, index) => (
                    <div key={index} className="flex items-center justify-between p-3 rounded-lg border">
                      <div className="flex items-center space-x-3">
                        {task.priority === 'high' ? 
                          <AlertCircle className="h-4 w-4 text-red-500" /> :
                          task.priority === 'medium' ?
                          <Clock className="h-4 w-4 text-yellow-500" /> :
                          <CheckCircle className="h-4 w-4 text-green-500" />
                        }
                        <span className="font-medium">{task.task}</span>
                      </div>
                      <span className="text-xs text-muted-foreground">{task.time}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-4">
                  <Button asChild variant="outline" className="w-full">
                    <Link href="/dashboard/staff/tasks">Xem tất cả công việc</Link>
                  </Button>
                </div>
              </>
            )} */}
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Thao tác nhanh</CardTitle>
          <CardDescription>
            Các chức năng thường sử dụng
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-4">
            <Button asChild className="h-auto flex-col py-6">
              <Link href="/dashboard/staff/orders/new">
                <ClipboardList className="h-8 w-8 mb-2" />
                Nhận đơn mới
              </Link>
            </Button>
            <Button asChild variant="outline" className="h-auto flex-col py-6">
              <Link href="/dashboard/staff/tables">
                <QrCode className="h-8 w-8 mb-2" />
                Quản lý bàn
              </Link>
            </Button>
            <Button asChild variant="outline" className="h-auto flex-col py-6">
              <Link href="/dashboard/staff/pos">
                <CreditCard className="h-8 w-8 mb-2" />
                Thu ngân
              </Link>
            </Button>
            <Button asChild variant="outline" className="h-auto flex-col py-6">
              <Link href="/dashboard/staff/customers">
                <Users className="h-8 w-8 mb-2" />
                Khách hàng
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
