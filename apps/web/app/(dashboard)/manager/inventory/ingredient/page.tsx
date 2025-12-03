"use client"

import React, { useState, useMemo } from "react"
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
import { Badge } from "@/components/elements/badge"
import { Checkbox } from "@/components/ui/checkbox"
import {
  DataTable,
  DataTableColumnHeader,
  DataTableSortButton
} from "@/components/elements/data-table"
import { IngredientDataColumn, StatsBoxProps } from "@/constants/interfaces"
import { useGetAllInventoryItemsQuery, useDeleteInventoryItemMutation } from "@/state/api"
import {
  Plus,
  Edit,
  Trash2,
  MoreHorizontal,
  Package,
  CheckCircle,
  XCircle,
  AlertTriangle,
  DollarSign,
  Eye
} from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { formatCurrency } from "@/lib/general/old/format-utils"
import { toast } from "sonner"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { StatsBox } from "@/components/elements/stats-box"

export default function IngredientListPage() {
  const router = useRouter()
  const { data: ingredients = [], isLoading, refetch } = useGetAllInventoryItemsQuery()
  const [deleteInventoryItem, { isLoading: isDeleting }] = useDeleteInventoryItemMutation()
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const handleDelete = async (id: string) => {
    try {
      await deleteInventoryItem(id).unwrap()
      toast.success("Xóa nguyên liệu thành công")
      setDeletingId(null)
      refetch()
    } catch (error) {
      console.error("Failed to delete ingredient:", error)
      toast.error("Có lỗi xảy ra khi xóa nguyên liệu")
    }
  }

  const stats = useMemo(() => {
    const totalItems = ingredients.length
    const availableItems = ingredients.filter((item: any) => (item.quantity || 0) > (item.minQuantity || 0)).length
    const unavailableItems = ingredients.filter((item: any) => (item.quantity || 0) <= 0).length
    const nearExpiryItems = ingredients.filter((item: any) => {
      if (!item.expiryDate) return false
      const expiry = new Date(item.expiryDate)
      const now = new Date()
      const diffTime = expiry.getTime() - now.getTime()
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
      return diffDays <= 7 && diffDays > 0
    }).length
    const totalValue = ingredients.reduce((acc: number, item: any) => acc + ((item.quantity || 0) * (item.unitCost || 0)), 0)

    return {
      totalItems,
      availableItems,
      unavailableItems,
      nearExpiryItems,
      totalValue
    }
  }, [ingredients])

  const statsBoxes: StatsBoxProps[] = [
    {
      title: "Tổng nguyên liệu",
      description: "Trong kho",
      icon: Package,
      stats: stats.totalItems
    },
    {
      title: "Có sẵn",
      description: "Còn tồn kho",
      icon: CheckCircle,
      color: "professional-green",
      stats: stats.availableItems
    },
    {
      title: "Hết hàng",
      description: "Không còn tồn kho",
      icon: XCircle,
      color: "professional-red",
      stats: stats.unavailableItems
    },
    {
      title: "Sắp hết hạn",
      description: "Trong 7 ngày tới",
      icon: AlertTriangle,
      color: "professional-orange",
      stats: stats.nearExpiryItems
    },
    {
      title: "Tổng giá trị",
      description: "Tồn kho",
      icon: DollarSign,
      color: "professional-blue",
      stats: formatCurrency({ value: stats.totalValue, currency: "VND" })
    },
  ]

  const columns: ColumnDef<IngredientDataColumn>[] = [
    {
      id: "select",
      header: ({ table }) => (
        <Checkbox
          checked={table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() && "indeterminate")}
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Select all"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label="Select row"
        />
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: "name",
      header: ({ column }) => (
        <DataTableSortButton column={column} title="Tên nguyên liệu" />
      ),
      cell: ({ row }) => (
        <div className="flex flex-col">
          <span className="font-medium">{row.original.name}</span>
          <span className="text-xs text-muted-foreground">{row.original.sku}</span>
        </div>
      ),
    },
    {
      accessorKey: "quantity",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Số lượng" />
      ),
      cell: ({ row }) => (
        <div className="font-medium">
          {row.original.quantity} {row.original.unit}
        </div>
      ),
    },
    {
      accessorKey: "unitCost",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Đơn giá" />
      ),
      cell: ({ row }) => (
        <div>
          {formatCurrency({ value: row.original.unitCost || 0, currency: "VND" })}
        </div>
      ),
    },
    {
      accessorKey: "supplier",
      header: "Nhà cung cấp",
      cell: ({ row }) => row.original.supplier || "N/A",
    },
    {
      accessorKey: "expiryDate",
      header: "Hạn sử dụng",
      cell: ({ row }) => {
        if (!row.original.expiryDate) return <span className="text-muted-foreground">N/A</span>
        return new Date(row.original.expiryDate).toLocaleDateString("vi-VN")
      },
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
              <DropdownMenuItem onClick={() => router.push(`/manager/inventory/ingredient/update/${item.id}`)}>
                <Edit className="mr-2 h-4 w-4" />
                Chỉnh sửa
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => router.push(`/manager/inventory/ingredient/${item.id}`)}>
                <Eye className="mr-2 h-4 w-4" />
                Xem chi tiết
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => setDeletingId(item.id)}
                className="text-destructive focus:text-destructive"
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Xóa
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
          <h1 className="text-3xl font-bold tracking-tight">Quản lý nguyên liệu</h1>
          <p className="text-muted-foreground">
            Danh sách và quản lý tồn kho nguyên liệu
          </p>
        </div>
        <Button onClick={() => router.push("/manager/inventory/ingredient/create")}>
          <Plus className="mr-2 h-4 w-4" />
          Thêm nguyên liệu
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        {statsBoxes.map((stat, index) => (
          <StatsBox key={index} {...stat} />
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Danh sách nguyên liệu</CardTitle>
          <CardDescription>
            Hiển thị tất cả nguyên liệu trong kho
          </CardDescription>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={columns}
            data={ingredients}
            search={{
              column: "name",
              placeholder: "Tìm kiếm nguyên liệu..."
            }}
            isLoading={isLoading}
          />
        </CardContent>
      </Card>

      <AlertDialog open={!!deletingId} onOpenChange={() => setDeletingId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Bạn có chắc chắn muốn xóa?</AlertDialogTitle>
            <AlertDialogDescription>
              Hành động này không thể hoàn tác. Nguyên liệu này sẽ bị xóa vĩnh viễn khỏi hệ thống.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Hủy</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deletingId && handleDelete(deletingId)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeleting ? "Đang xóa..." : "Xóa"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
