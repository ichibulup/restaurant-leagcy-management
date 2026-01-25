"use client"

import React, { useMemo, useState } from "react"
import { ColumnDef } from "@tanstack/react-table"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/element/badge"
import {
  DataTable,
  DataTableColumnHeader,
  DataTableSortButton
} from "@/components/element/data-table"
import { IngredientDataColumn, StatsBoxProps, SupplierItem } from "@/lib/interfaces"
import {
  useCreateSupplierItemMutation,
  useGetInventoryItemsQuery,
  useGetSupplierItemsQuery,
  useGetSuppliersQuery
} from "@/state/api"
import { CheckCircle, Clock, Layers, Package } from "lucide-react"
import { formatCurrency } from "@/lib/general/old/format-utils"
import { toast } from "sonner"
import { StatsBox } from "@/components/element/stats-box"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select"
import { useOrganization } from "@/hooks/use-organization"
import { useUser } from "@/hooks/use-user"
import { getMetadataId } from "@/lib/utils/formatters"

type SupplierItemRow = SupplierItem & {
  inventoryItem?: IngredientDataColumn | null
  supplier?: { name?: string | null } | null
  inventoryName: string
  inventoryUnit: string
  inventoryDescription: string
}

const toNumber = (value: unknown) => {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : 0
  }
  if (typeof value === "string") {
    const parsed = Number(value)
    return Number.isFinite(parsed) ? parsed : 0
  }
  return 0
}

export default function IngredientListPage() {
  const { organizationId } = useOrganization()
  const { user } = useUser()

  const {
    data: suppliers = [],
    isLoading: isSuppliersLoading
  } = useGetSuppliersQuery(
    { organizationId },
    { skip: !organizationId }
  )

  const supplierFromOrg = useMemo(() => {
    if (!suppliers.length) return null
    const activeSupplier = suppliers.find((supplier: any) => supplier.status === "active")
    return activeSupplier ?? suppliers[0]
  }, [suppliers])

  const supplierId = supplierFromOrg?.id ?? ""
  console.log(supplierId, suppliers)

  const {
    data: supplierItemsRaw = [],
    refetch: refetchSupplierItems,
  } = useGetSupplierItemsQuery(
    supplierId ? { supplierId } : undefined,
    { skip: !supplierId }
  )

  const {
    data: inventoryItemsRaw = [],
    refetch: refetchInventory,
    isLoading: isInventoryLoading,
  } = useGetInventoryItemsQuery()

  const [createSupplierItem, { isLoading: isCreating }] = useCreateSupplierItemMutation()

  const [formState, setFormState] = useState({
    inventoryItemId: "",
    unitPrice: "",
    minOrderQty: "",
    leadTimeDays: "",
    supplierSku: "",
  })

  const supplierItems: SupplierItemRow[] = useMemo(
    () =>
      (supplierItemsRaw as SupplierItemRow[]).map((item) => ({
        ...item,
        inventoryName: item.inventoryItem?.name ?? "Chưa có tên",
        inventoryUnit: item.inventoryItem?.unit ?? "",
        inventoryDescription: item.inventoryItem?.description ?? "",
      })),
    [supplierItemsRaw]
  )

  const inventoryItems = inventoryItemsRaw as IngredientDataColumn[]

  const availableInventoryItems = useMemo(() => {
    const existingIds = new Set(supplierItems.map((item) => item.inventoryItemId))
    return inventoryItems.filter((item) => !existingIds.has(item.id))
  }, [inventoryItems, supplierItems])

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

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()

    if (!supplierId) {
      toast.error("Không tìm thấy nhà cung cấp để gửi yêu cầu")
      return
    }

    if (!formState.inventoryItemId) {
      toast.error("Vui lòng chọn nguyên liệu")
      return
    }

    const unitPrice = formState.unitPrice.trim()
      ? Number(formState.unitPrice)
      : Number.NaN
    if (!Number.isFinite(unitPrice)) {
      toast.error("Đơn giá không hợp lệ")
      return
    }

    const minOrderQty = formState.minOrderQty.trim()
      ? Number(formState.minOrderQty)
      : undefined
    if (minOrderQty !== undefined && !Number.isFinite(minOrderQty)) {
      toast.error("Số lượng tối thiểu không hợp lệ")
      return
    }

    const leadTimeDays = formState.leadTimeDays.trim()
      ? Number.parseInt(formState.leadTimeDays, 10)
      : undefined
    if (leadTimeDays !== undefined && !Number.isFinite(leadTimeDays)) {
      toast.error("Lead time không hợp lệ")
      return
    }

    try {
      await createSupplierItem({
        supplierId,
        inventoryItemId: formState.inventoryItemId,
        unitPrice,
        minOrderQty,
        leadTimeDays,
        supplierSku: formState.supplierSku.trim() || undefined,
        isPreferred: false,
      }).unwrap()

      setFormState({
        inventoryItemId: "",
        unitPrice: "",
        minOrderQty: "",
        leadTimeDays: "",
        supplierSku: "",
      })
      refetchSupplierItems()
    } catch (error) {
      console.error("Failed to create supplier item:", error)
    }
  }

  const handleReloadSupplierItems = () => {
    if (supplierId) {
      refetchSupplierItems()
    }
  }

  const supplierColumns: ColumnDef<SupplierItemRow>[] = [
    {
      accessorKey: "inventoryName",
      header: ({ column }) => (
        <DataTableSortButton column={column} title="Nguyên liệu" />
      ),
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
    },
    {
      accessorKey: "unitPrice",
      header: ({ column }) => (
        <div className="text-right">
          <DataTableColumnHeader column={column} title="Đơn giá" />
        </div>
      ),
      cell: ({ row }) => {
        const unitPrice = toNumber(row.original.unitPrice)
        return (
          <div className="text-right">
            {formatCurrency({ value: unitPrice, currency: "VND" })}
          </div>
        )
      },
    },
    {
      id: "minOrderQty",
      header: () => <div className="text-right">Tối thiểu</div>,
      cell: ({ row }) => {
        const minOrderQty = row.original.minOrderQty
        if (minOrderQty === null || minOrderQty === undefined) {
          return <div className="text-right text-muted-foreground">-</div>
        }
        const numeric = toNumber(minOrderQty)
        return (
          <div className="text-right">
            {numeric ? numeric.toLocaleString() : minOrderQty} {row.original.inventoryUnit}
          </div>
        )
      },
    },
    {
      accessorKey: "leadTimeDays",
      header: () => <div className="text-right">Lead time</div>,
      cell: ({ row }) => (
        <div className="text-right">
          {row.original.leadTimeDays ?? <span className="text-muted-foreground">-</span>}
        </div>
      ),
    },
    {
      accessorKey: "supplierSku",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Mã NCC" />
      ),
      cell: ({ row }) => (
        <span>{row.original.supplierSku || "-"}</span>
      ),
    },
    {
      accessorKey: "isPreferred",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Trạng thái" />
      ),
      cell: ({ row }) => (
        row.original.isPreferred ? (
          <Badge variant="success">Đã duyệt</Badge>
        ) : (
          <Badge variant="warning">Chờ duyệt</Badge>
        )
      ),
    },
  ]

  const inventoryColumns: ColumnDef<IngredientDataColumn>[] = [
    {
      accessorKey: "name",
      header: ({ column }) => (
        <DataTableSortButton column={column} title="Tên nguyên liệu" />
      ),
      cell: ({ row }) => (
        <div className="flex flex-col">
          <span className="font-medium">{row.original.name}</span>
          <span className="text-xs text-muted-foreground">{row.original.unit}</span>
        </div>
      ),
    },
    {
      accessorKey: "unitCost",
      header: ({ column }) => (
        <div className="text-right">
          <DataTableColumnHeader column={column} title="Đơn giá" />
        </div>
      ),
      cell: ({ row }) => (
        <div className="text-right">
          {formatCurrency({
            value: toNumber(row.original.unitCost),
            currency: "VND",
          })}
        </div>
      ),
    },
    {
      accessorKey: "supplier",
      header: ({ column }) => (
        <DataTableSortButton column={column} title="Nhà cung cấp" />
      ),
      cell: ({ row }) => {
        const supplierName =
          row.original.supplier ||
          (row.original as any).supplierName ||
          "Chưa có"
        const initials = supplierName
          .split(" ")
          .filter(Boolean)
          .slice(0, 2)
          .map((part: any) => part[0])
          .join("")
          .toUpperCase()

        return (
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-md bg-accent flex items-center justify-center">
              <span className="text-sm font-medium text-primary">
                {initials || "NA"}
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate">{supplierName}</div>
            </div>
          </div>
        )
      },
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Nguyên liệu cung cấp</h1>
        <p className="text-muted-foreground">
          Theo dõi nguyên liệu bạn đang cung cấp và gửi đề xuất mới cho chuỗi nhà hàng
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {statsBoxes.map((stat, index) => (
          <StatsBox key={index} {...stat} />
        ))}
      </div>

      {!supplierId && !isSuppliersLoading && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="py-4 text-sm text-red-700">
            Không tìm thấy nhà cung cấp cho tài khoản này. Vui lòng kiểm tra lại
            thông tin tổ chức hoặc liên hệ quản trị hệ thống.
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Đăng ký cung cấp nguyên liệu</CardTitle>
          <CardDescription>
            Gửi yêu cầu để chuỗi nhà hàng xem xét và phê duyệt nguyên liệu bạn muốn cung cấp
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="inventoryItemId">Nguyên liệu *</Label>
                <Select
                  value={formState.inventoryItemId}
                  onValueChange={(value) =>
                    setFormState((prev) => ({ ...prev, inventoryItemId: value }))
                  }
                  disabled={!supplierId || isCreating}
                >
                  <SelectTrigger id="inventoryItemId">
                    <SelectValue placeholder="Chọn nguyên liệu" />
                  </SelectTrigger>
                  <SelectContent>
                    {isInventoryLoading ? (
                      <SelectItem value="loading" disabled>
                        Đang tải nguyên liệu...
                      </SelectItem>
                    ) : availableInventoryItems.length === 0 ? (
                      <SelectItem value="none" disabled>
                        Không còn nguyên liệu khả dụng
                      </SelectItem>
                    ) : (
                      availableInventoryItems.map((item) => (
                        <SelectItem key={item.id} value={item.id}>
                          {item.name} ({item.unit})
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="unitPrice">Đơn giá (VND) *</Label>
                <Input
                  id="unitPrice"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="VD: 25000"
                  value={formState.unitPrice}
                  onChange={(event) =>
                    setFormState((prev) => ({ ...prev, unitPrice: event.target.value }))
                  }
                  disabled={!supplierId || isCreating}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="minOrderQty">Số lượng tối thiểu</Label>
                <Input
                  id="minOrderQty"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="VD: 10"
                  value={formState.minOrderQty}
                  onChange={(event) =>
                    setFormState((prev) => ({ ...prev, minOrderQty: event.target.value }))
                  }
                  disabled={!supplierId || isCreating}
                />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="leadTimeDays">Lead time (ngày)</Label>
                <Input
                  id="leadTimeDays"
                  type="number"
                  min="0"
                  step="1"
                  placeholder="VD: 3"
                  value={formState.leadTimeDays}
                  onChange={(event) =>
                    setFormState((prev) => ({ ...prev, leadTimeDays: event.target.value }))
                  }
                  disabled={!supplierId || isCreating}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="supplierSku">Mã hàng NCC</Label>
                <Input
                  id="supplierSku"
                  placeholder="VD: NCC-001"
                  value={formState.supplierSku}
                  onChange={(event) =>
                    setFormState((prev) => ({ ...prev, supplierSku: event.target.value }))
                  }
                  disabled={!supplierId || isCreating}
                />
              </div>

              <div className="flex items-end justify-end">
                <Button type="submit" disabled={!supplierId || isCreating}>
                  {isCreating ? "Đang gửi..." : "Gửi đề xuất"}
                </Button>
              </div>
            </div>

            <p className="text-xs text-muted-foreground">
              Yêu cầu sẽ ở trạng thái chờ duyệt cho đến khi quản trị viên phê duyệt. Khi
              được duyệt, trạng thái sẽ chuyển sang "Đã duyệt".
            </p>
          </form>
        </CardContent>
      </Card>

      <div className="space-y-3">
        <div>
          <h2 className="text-xl font-semibold">Nguyên liệu bạn đang cung cấp</h2>
          <p className="text-muted-foreground">
            Danh sách nguyên liệu đã đăng ký cho chuỗi nhà hàng
          </p>
        </div>
        <DataTable
          columns={supplierColumns}
          data={supplierItems}
          search={{
            column: "inventoryName",
            placeholder: "Tìm nguyên liệu đã đăng ký...",
          }}
          onReload={handleReloadSupplierItems}
          max="inventoryName"
        />
      </div>

      <div className="space-y-3">
        <div>
          <h2 className="text-xl font-semibold">Tất cả nguyên liệu</h2>
          <p className="text-muted-foreground">
            Danh sách nguyên liệu có trong hệ thống (chỉ xem)
          </p>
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
