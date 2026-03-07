"use client"

import React from "react"
import { useRouter } from "next/navigation"
import { ColumnDef } from "@tanstack/react-table"
import {
  DataTable,
  DataTableSortButton
} from "@/components/element/data-table"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@/components/ui/card"
import { InventoryBalance, InventoryItemShortly, RestaurantShortly, WarehouseShortly } from "@/lib/interfaces"
import { useGetInventoryBalancesQuery, useGetWarehousesQuery } from "@/state/api"
import {
  Calendar,
  CheckCircle,
  MapPin,
  Phone,
  Plus,
  User,
  Warehouse as WarehouseIcon,
  XCircle
} from "lucide-react"
import { format } from "date-fns"
import { vi } from "date-fns/locale"
import { useRestaurant } from "@/hooks/use-organization"

interface InventoryBalanceDataColumns extends InventoryBalance {
  inventoryItem: InventoryItemShortly | null
  restaurant?: RestaurantShortly | null
  warehouse?: WarehouseShortly | null
}

export default function InventoryAuditPage() {
  const router = useRouter()
  const { restaurant, restaurantId, isLoading: isRestaurantLoading } = useRestaurant()
  const currentRestaurantId = restaurant?.id || restaurantId || ""

  const {
    data: warehouses = [],
    isLoading: isWarehouseLoading,
  } = useGetWarehousesQuery(
    { restaurantId: currentRestaurantId },
    { skip: !currentRestaurantId }
  )

  const warehouse = React.useMemo(() => {
    const items = Array.isArray(warehouses) ? (warehouses as any[]) : []
    return items.length > 0 ? items[0] : null
  }, [warehouses])

  const { data: balances = [] } = useGetInventoryBalancesQuery(
    {
      restaurantId: currentRestaurantId,
      warehouseId: warehouse?.id || "",
    },
    {
      skip: !currentRestaurantId || !warehouse?.id,
    }
  )

  const columns: ColumnDef<InventoryBalanceDataColumns>[] = [
    {
      accessorKey: "balanceDate",
      header: ({ column }) => (
        <DataTableSortButton column={column} title="Ngày cân bằng" />
      ),
      cell: ({ row }) => {
        const date = row.original.balanceDate ? new Date(row.original.balanceDate) : new Date()
        return (
          <div className="flex items-center">
            <Calendar className="mr-2 h-4 w-4 text-muted-foreground" />
            {format(date, "dd/MM/yyyy", { locale: vi })}
          </div>
        )
      },
      size: 200,
    },
    {
      accessorKey: "warehouse",
      header: "Kho",
      // cell: () => warehouse?.name || "N/A",
      // header: ({ column }) => (
      //   <DataTableSortButton column={column} title="Nguyên liệu" />
      // ),
      cell: ({ row }) => {
        return (
          <div className="flex items-center gap-3">
            <div className="flex-shrink-0">
              <div className="h-9 w-9 rounded-md bg-accent flex items-center justify-center">
                {/* <Package className="h-4 w-4 text-primary" /> */}
                UK
              </div>
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate">{row.original.warehouse?.name}</div>
              <div className="truncate text-xs text-muted-foreground">
                {row.original.restaurant?.name || "Không có mô tả"}
              </div>
            </div>
          </div>
        );
      },
      size: 300,
    },
    {
      accessorKey: "inventoryItem",
      header: "Nguyên liệu",
      cell: ({ row }) => row.original.inventoryItem?.name || "N/A",
    },
    {
      accessorKey: "openingBalance",
      header: "Tồn đầu",
      cell: ({ row }) => row.original.openingBalance,
    },
    {
      accessorKey: "receivedQty",
      header: "Nhập",
      cell: ({ row }) => <span className="text-green-600">+{row.original.receivedQty}</span>,
    },
    {
      accessorKey: "issuedQty",
      header: "Xuất",
      cell: ({ row }) => <span className="text-red-600">-{row.original.issuedQty}</span>,
    },
    {
      accessorKey: "adjustedQty",
      header: "Điều chỉnh",
      cell: ({ row }) => row.original.adjustedQty,
    },
    {
      accessorKey: "closingBalance",
      header: "Tồn cuối",
      cell: ({ row }) => <span className="font-bold">{row.original.closingBalance}</span>,
    },
  ]

  return (
    <div className="space-y-6">

      {(isRestaurantLoading || isWarehouseLoading) && (
        <Card>
          <CardContent className="py-8 text-sm text-muted-foreground">
            Đang tải thông tin kho...
          </CardContent>
        </Card>
      )}

      {!isRestaurantLoading && !isWarehouseLoading && !currentRestaurantId && (
        <Card>
          <CardHeader>
            <CardTitle>Chưa xác định nhà hàng</CardTitle>
            <CardDescription>
              Không tìm thấy nhà hàng hiện tại trong tài khoản của bạn.
            </CardDescription>
          </CardHeader>
        </Card>
      )}

      {!isRestaurantLoading && !isWarehouseLoading && currentRestaurantId && !warehouse && (
        <Card>
          <CardHeader>
            <CardTitle>Nhà hàng chưa có kho</CardTitle>
            <CardDescription>
              Mỗi nhà hàng chỉ có 1 kho. Hãy tạo kho trước khi thao tác nhập/xuất/chuyển/cân bằng.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => router.push("/warehouse/change/create")}>
              <Plus className="mr-2 h-4 w-4" />
              Tạo kho
            </Button>
          </CardContent>
        </Card>
      )}

      {warehouse && (
        <>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <WarehouseIcon className="h-5 w-5" />
                Thông tin kho hiện tại
              </CardTitle>
              <CardDescription>
                Mọi thao tác kho của nhà hàng sẽ áp dụng trên kho này.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <p className="text-sm text-muted-foreground">Tên kho</p>
                <p className="font-medium">{warehouse.name || "Chưa cập nhật"}</p>
              </div>

              <div>
                <p className="text-sm text-muted-foreground">Trạng thái</p>
                <p className="font-medium flex items-center gap-2">
                  {(warehouse.isActive ?? warehouse.is_active) ? (
                    <>
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      Hoạt động
                    </>
                  ) : (
                    <>
                      <XCircle className="h-4 w-4 text-red-600" />
                      Ngưng hoạt động
                    </>
                  )}
                </p>
              </div>

              <div>
                <p className="text-sm text-muted-foreground flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  Địa chỉ
                </p>
                <p className="font-medium">{warehouse.address || "Chưa cập nhật"}</p>
              </div>

              <div>
                <p className="text-sm text-muted-foreground flex items-center gap-2">
                  <User className="h-4 w-4" />
                  Người liên hệ
                </p>
                <p className="font-medium">{warehouse.contactName || "Chưa cập nhật"}</p>
              </div>

              <div>
                <p className="text-sm text-muted-foreground flex items-center gap-2">
                  <Phone className="h-4 w-4" />
                  Số điện thoại
                </p>
                <p className="font-medium">{warehouse.contactPhone || "Chưa cập nhật"}</p>
              </div>
            </CardContent>
          </Card>

          <DataTable
            columns={columns}
            data={balances}
            max="inventoryItem"
            search={{
              column: "inventoryItem",
              placeholder: "Tìm kiếm nguyên liệu..."
            }}
          />
        </>
      )}
    </div>
  )
}
