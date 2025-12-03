"use client"

import React, { useState } from "react"
import { useRouter } from "next/navigation"
import { ColumnDef } from "@tanstack/react-table"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  DataTable,
  DataTableColumnHeader,
  DataTableSortButton
} from "@/components/elements/data-table"
import { InventoryBalance } from "@/constants/interfaces"
import { useGetInventoryBalancesQuery } from "@/state/api"
import {
  Plus,
  MoreHorizontal,
  Eye,
  Calendar
} from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { format } from "date-fns"
import { vi } from "date-fns/locale"

export default function InventoryAuditPage() {
  const router = useRouter()
  const { data: balances = [], isLoading } = useGetInventoryBalancesQuery({})

  const columns: ColumnDef<InventoryBalance>[] = [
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
    },
    {
      accessorKey: "warehouse.name",
      header: "Kho",
      cell: ({ row }) => row.original.warehouse?.name || row.original.warehouseId || "N/A",
    },
    {
      accessorKey: "inventoryItem.name",
      header: "Nguyên liệu",
      cell: ({ row }) => row.original.inventoryItem?.name || row.original.inventoryItemId || "N/A",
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
    {
      id: "actions",
      cell: ({ row }) => {
        const item = row.original
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8 p-0">
                <span className="sr-only">Open menu</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => router.push(`/manager/inventory/audit/${item.id}`)}>
                <Eye className="mr-2 h-4 w-4" />
                Xem chi tiết
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )
      },
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Cân bằng kho</h1>
          <p className="text-muted-foreground">
            Theo dõi biến động tồn kho hàng ngày
          </p>
        </div>
        {/* <Button onClick={() => router.push("/manager/inventory/audit/create")}>
          <Plus className="mr-2 h-4 w-4" />
          Tạo phiếu kiểm kê
        </Button> */}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Lịch sử cân bằng kho</CardTitle>
          <CardDescription>
            Danh sách các bản ghi cân bằng kho
          </CardDescription>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={columns}
            data={balances}
            search={{
              column: "inventoryItem.name", // Assuming we can search by item name if flattened or handled by table
              placeholder: "Tìm kiếm..."
            }}
            isLoading={isLoading}
          />
        </CardContent>
      </Card>
    </div>
  )
}
