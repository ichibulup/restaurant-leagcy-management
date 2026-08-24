"use client"

import React, { useEffect, useMemo, useState } from "react"
import { Suspense } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { IngredientDataColumn, SupplierItem } from "@/lib/interfaces"
import {
  useCreateSupplierItemMutation,
  useGetInventoryItemsQuery,
  useGetSupplierItemsQuery,
  useGetSuppliersQuery,
  useUpdateSupplierItemMutation,
} from "@/state/api"
import { useOrganization } from "@/hooks/use-organization"
import { toast } from "sonner"

type SupplierItemRow = SupplierItem & {
  inventoryItem?: IngredientDataColumn | null
}

export default function SupplierRegisterIngredientPage() {
  return (
    <Suspense fallback={null}>
      <SupplierRegisterIngredient />
    </Suspense>
  )
}

function SupplierRegisterIngredient() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const editingItemId = searchParams.get("itemId")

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

  const { data: inventoryItemsRaw = [], isLoading: isInventoryLoading } = useGetInventoryItemsQuery()

  const [createSupplierItem, { isLoading: isCreating }] = useCreateSupplierItemMutation()
  const [updateSupplierItem, { isLoading: isUpdating }] = useUpdateSupplierItemMutation()

  const supplierItems = supplierItemsRaw as SupplierItemRow[]
  const inventoryItems = inventoryItemsRaw as IngredientDataColumn[]

  const editingItem = useMemo(() => {
    if (!editingItemId) return null
    return supplierItems.find((item) => item.id === editingItemId) ?? null
  }, [supplierItems, editingItemId])

  const [formState, setFormState] = useState({
    inventoryItemId: "",
    unitPrice: "",
    minOrderQty: "",
    leadTimeDays: "",
    supplierSku: "",
  })

  useEffect(() => {
    if (!editingItem) return
    setFormState({
      inventoryItemId: editingItem.inventoryItemId,
      unitPrice: editingItem.unitPrice ? String(editingItem.unitPrice) : "",
      minOrderQty: editingItem.minOrderQty ? String(editingItem.minOrderQty) : "",
      leadTimeDays:
        editingItem.leadTimeDays !== null && editingItem.leadTimeDays !== undefined
          ? String(editingItem.leadTimeDays)
          : "",
      supplierSku: editingItem.supplierSku ?? "",
    })
  }, [editingItem])

  const availableInventoryItems = useMemo(() => {
    const existingIds = new Set(supplierItems.map((item) => item.inventoryItemId))
    return inventoryItems.filter((item) => !existingIds.has(item.id))
  }, [inventoryItems, supplierItems])

  const canSubmit = !!supplierId && !(isCreating || isUpdating)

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

    const unitPrice = formState.unitPrice.trim() ? Number(formState.unitPrice) : Number.NaN
    if (!Number.isFinite(unitPrice)) {
      toast.error("Đơn giá không hợp lệ")
      return
    }

    const minOrderQty = formState.minOrderQty.trim() ? Number(formState.minOrderQty) : undefined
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
      if (editingItem) {
        await updateSupplierItem({
          id: editingItem.id,
          data: {
            unitPrice,
            minOrderQty,
            leadTimeDays,
            supplierSku: formState.supplierSku.trim() || undefined,
          },
        }).unwrap()
        toast.success("Cập nhật mặt hàng cung cấp thành công")
      } else {
        await createSupplierItem({
          supplierId,
          inventoryItemId: formState.inventoryItemId,
          unitPrice,
          minOrderQty,
          leadTimeDays,
          supplierSku: formState.supplierSku.trim() || undefined,
          isPreferred: false,
        }).unwrap()
        toast.success("Đăng ký nguyên liệu thành công")
      }

      await refetchSupplierItems()
      router.push("/supplier/inventory/ingredient")
    } catch (error) {
      console.error("Failed to submit supplier item:", error)
      toast.error(editingItem ? "Có lỗi khi cập nhật mặt hàng" : "Có lỗi khi đăng ký nguyên liệu")
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            {editingItem ? "Chỉnh sửa mặt hàng cung cấp" : "Đăng ký nguyên liệu mới"}
          </h1>
          <p className="text-muted-foreground">
            {editingItem
              ? "Bạn chỉ có thể chỉnh sửa mặt hàng đang cung cấp của mình"
              : "Gửi đề xuất nguyên liệu mới để chuỗi nhà hàng xem xét"}
          </p>
        </div>
        <Button asChild variant="outline">
          <Link href="/supplier/inventory/ingredient">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Quay lại danh sách
          </Link>
        </Button>
      </div>

      {!supplierId && !isSuppliersLoading ? (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="py-4 text-sm text-red-700">
            Không tìm thấy nhà cung cấp cho tài khoản này. Vui lòng kiểm tra lại thông tin tổ chức.
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>{editingItem ? "Thông tin cập nhật" : "Thông tin đăng ký"}</CardTitle>
          <CardDescription>
            {editingItem
              ? "Cập nhật đơn giá, số lượng tối thiểu và lead time cho mặt hàng đã đăng ký"
              : "Chọn nguyên liệu và điền thông tin để gửi đề xuất"}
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
                  disabled={!canSubmit || !!editingItem}
                >
                  <SelectTrigger id="inventoryItemId">
                    <SelectValue placeholder="Chọn nguyên liệu" />
                  </SelectTrigger>
                  <SelectContent>
                    {isInventoryLoading ? (
                      <SelectItem value="loading" disabled>
                        Đang tải nguyên liệu...
                      </SelectItem>
                    ) : editingItem ? (
                      <SelectItem value={editingItem.inventoryItemId}>
                        {editingItem.inventoryItem?.name || "Nguyên liệu"}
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
                  disabled={!canSubmit}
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
                  disabled={!canSubmit}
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
                  disabled={!canSubmit}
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
                  disabled={!canSubmit}
                />
              </div>

              <div className="flex items-end justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => router.push("/supplier/inventory/ingredient")}>Hủy</Button>
                <Button type="submit" disabled={!canSubmit}>
                  {isCreating || isUpdating
                    ? "Đang xử lý..."
                    : editingItem
                      ? "Lưu thay đổi"
                      : "Gửi đề xuất"}
                </Button>
              </div>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
