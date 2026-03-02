"use client"

import React, { useMemo } from "react"
import { useRouter } from "next/navigation"
import { ColumnDef } from "@tanstack/react-table"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/element/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { DataTable, DataTableColumnHeader, DataTableSortButton } from "@/components/element/data-table"
import { IngredientDataColumn, StatsBoxProps, SupplierItem } from "@/lib/interfaces"
import { useGetInventoryItemsQuery, useGetSupplierItemsQuery, useGetSuppliersQuery } from "@/state/api"
import { CheckCircle, Clock, Edit, Layers, Package, Plus } from "lucide-react"
import { formatCurrency } from "@/lib/utils/formatters"
import { StatsBox } from "@/components/element/stats-box"
import { useOrganization } from "@/hooks/use-organization"

type SupplierItemRow = SupplierItem & {
  inventoryItem?: IngredientDataColumn | null
  supplier?: { name?: string | null } | null
  inventoryName: string
  inventoryUnit: string
  inventoryDescription: string
}

const toNumber = (value: unknown) => {
  if (typeof value === "number") return Number.isFinite(value) ? value : 0
  if (typeof value === "string") {
    const parsed = Number(value)
    return Number.isFinite(parsed) ? parsed : 0
  }
  return 0
}

export default function IngredientListPage() {
  const router = useRouter()
  const { organizationId } = useOrganization()

  const { data: suppliers = [], isLoading: isSuppliersLoading } = useGetSuppliersQuery(
    { organizationId },
    { skip: !organizationId },
  )

  const supplierFromOrg = useMemo(() => {
    if (!suppliers.length) return null
    const activeSupplier = suppliers.find((supplier: any) => supplier.status === "active")
    return activeSupplier ?? suppliers[0]
  }, [suppliers])

  const supplierId = supplierFromOrg?.id ?? ""

  const { data: supplierItemsRaw = [], refetch: refetchSupplierItems } = useGetSupplierItemsQuery(
    supplierId ? { supplierId } : undefined,
    { skip: !supplierId },
  )

  const { data: inventoryItemsRaw = [], refetch: refetchInventory } = useGetInventoryItemsQuery()

  const supplierItems: SupplierItemRow[] = useMemo(() => {
    return (supplierItemsRaw as SupplierItemRow[]).map((item) => {
      const inventoryName = item.inventoryItem && item.inventoryItem.name ? item.inventoryItem.name : "Chưa có tên"
      const inventoryUnit = item.inventoryItem && item.inventoryItem.unit ? String(item.inventoryItem.unit) : ""
      const inventoryDescription =
        item.inventoryItem && item.inventoryItem.description ? item.inventoryItem.description : ""

      return {
        ...item,
        inventoryName,
        inventoryUnit,
        inventoryDescription,
      }
    })
  }, [supplierItemsRaw])

  const inventoryItems = inventoryItemsRaw as IngredientDataColumn[]

  const stats = useMemo(() => {
    const totalSupplierItems = supplierItems.length
    const preferredItems = supplierItems.filter((item) => item.isPreferred).length
    const pendingItems = totalSupplierItems - preferredItems
    const totalInventoryItems = inventoryItems.length

    return {
      totalSupplierItems,
      preferredItems,
      pendingItems,
      totalInventoryItems,
    }
  }, [supplierItems, inventoryItems])

  const statsBoxes: StatsBoxProps[] = [
    {
      title: "Nguyên liệu đang cung cấp",
      description: "Tổng số bạn đăng ký",
      icon: Package,
      stats: stats.totalSupplierItems,
    },
    {
      title: "Đã duyệt",
      description: "Đang là nhà cung cấp chính",
      icon: CheckCircle,
      color: "professional-green",
      stats: stats.preferredItems,
    },
    {
      title: "Chờ duyệt",
      description: "Đang đợi phê duyệt",
      icon: Clock,
      color: "professional-yellow",
      stats: stats.pendingItems,
    },
    {
      title: "Tổng nguyên liệu",
      description: "Có trong hệ thống",
      icon: Layers,
      color: "professional-blue",
      stats: stats.totalInventoryItems,
    },
  ]

  const supplierColumns: ColumnDef<SupplierItemRow>[] = [
    {
      id: "select",
      header: ({ table }) => (
        <Checkbox
          className="h-4.5 w-4.5 ml-2"
          checked={table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() && "indeterminate")}
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Select all"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          className="h-4.5 w-4.5 ml-2"
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label="Select row"
        />
      ),
      enableSorting: false,
      enableHiding: false,
      size: 50,
    },
    {
      accessorKey: "inventoryName",
      header: ({ column }) => <DataTableSortButton column={column} title="Nguyên liệu" />,
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-md bg-accent flex items-center justify-center">
            <Package className="h-4 w-4 text-primary" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate">{row.original.inventoryName}</div>
            <div className="truncate text-xs text-muted-foreground">
              {row.original.inventoryDescription || "Không có mô tả"}
            </div>
          </div>
        </div>
      ),
      size: 300,
    },
    {
      accessorKey: "inventoryUnit",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Đơn vị" />,
      cell: ({ row }) => (
        <div className="flex justify-center items-center">
          <Badge variant="outline">{row.original.inventoryUnit || "-"}</Badge>
        </div>
      ),
      size: 120,
    },
    {
      accessorKey: "unitPrice",
      header: ({ column }) => (
        <div className="text-right">
          <DataTableColumnHeader column={column} title="Đơn giá" />
        </div>
      ),
      cell: ({ row }) => (
        <div className="text-right">{formatCurrency({ value: toNumber(row.original.unitPrice), currency: "VND" })}</div>
      ),
      size: 140,
    },
    {
      accessorKey: "isPreferred",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Trạng thái" />,
      cell: ({ row }) =>
        row.original.isPreferred ? <Badge variant="success">Đã duyệt</Badge> : <Badge variant="warning">Chờ duyệt</Badge>,
      size: 120,
    },
    {
      id: "actions",
      enableResizing: false,
      size: 120,
      cell: ({ row }) => (
        <div className="flex justify-center">
          <Button
            variant="outline"
            size="sm"
            onClick={() => router.push(`/supplier/inventory/register?itemId=${row.original.id}`)}
          >
            <Edit className="mr-2 h-4 w-4" />
            Chỉnh sửa
          </Button>
        </div>
      ),
    },
  ]

  const inventoryColumns: ColumnDef<IngredientDataColumn>[] = [
    {
      id: "select",
      header: ({ table }) => (
        <Checkbox
          className="h-4.5 w-4.5 ml-2"
          checked={table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() && "indeterminate")}
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Select all"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          className="h-4.5 w-4.5 ml-2"
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label="Select row"
        />
      ),
      enableSorting: false,
      enableHiding: false,
      size: 50,
    },
    {
      accessorKey: "name",
      header: ({ column }) => <DataTableSortButton column={column} title="Nguyên liệu" />,
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-md bg-accent flex items-center justify-center">
            <Package className="h-4 w-4 text-primary" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate">{row.original.name}</div>
            <div className="truncate text-xs text-muted-foreground">{row.original.description || "Không có mô tả"}</div>
          </div>
        </div>
      ),
      size: 300,
    },
    {
      accessorKey: "unit",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Đơn vị" />,
      cell: ({ row }) => (
        <div className="flex justify-center items-center">
          <Badge variant="outline">{row.original.unit || "-"}</Badge>
        </div>
      ),
      size: 120,
    },
    {
      accessorKey: "unitCost",
      header: () => <div className="text-right">Đơn giá</div>,
      cell: ({ row }) => (
        <div className="text-right font-medium">
          {formatCurrency({ value: toNumber(row.original.unitCost), currency: "VND" })}
        </div>
      ),
      size: 140,
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Nguyên liệu cung cấp</h1>
          <p className="text-muted-foreground">Quản lý nguyên liệu bạn cung cấp và xem danh sách nguyên liệu hệ thống</p>
        </div>
        <Button onClick={() => router.push("/supplier/inventory/register")}> 
          <Plus className="mr-2 h-4 w-4" />
          Đăng ký nguyên liệu mới
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {statsBoxes.map((stat, index) => (
          <StatsBox key={index} {...stat} />
        ))}
      </div>

      {!supplierId && !isSuppliersLoading && (
        <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          Không tìm thấy nhà cung cấp cho tài khoản này. Vui lòng kiểm tra lại thông tin tổ chức.
        </div>
      )}

      <div className="space-y-3">
        <div>
          <h2 className="text-xl font-semibold">Nguyên liệu nhà cung cấp đang cung cấp</h2>
          <p className="text-muted-foreground">Bảng này cho phép chỉnh sửa thông tin mặt hàng bạn đã đăng ký</p>
        </div>
        <DataTable
          columns={supplierColumns}
          data={supplierItems}
          search={{
            column: "inventoryName",
            placeholder: "Tìm nguyên liệu đã đăng ký...",
          }}
          onReload={() => supplierId && refetchSupplierItems()}
          max="inventoryName"
        />
      </div>

      <div className="space-y-3">
        <div>
          <h2 className="text-xl font-semibold">Tổng nguyên liệu hệ thống</h2>
          <p className="text-muted-foreground">Bảng chỉ xem, không cho chỉnh sửa</p>
        </div>
        <DataTable
          columns={inventoryColumns}
          data={inventoryItems}
          search={{
            column: "name",
            placeholder: "Tìm nguyên liệu...",
          }}
          onReload={refetchInventory}
          max="name"
        />
      </div>
    </div>
  )
}
