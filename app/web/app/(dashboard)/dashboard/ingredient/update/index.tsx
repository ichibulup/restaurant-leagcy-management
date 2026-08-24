"use client"

import React from "react"
import { useRouter, useParams, usePathname } from "next/navigation"
import { InventoryItemForm } from "@/components/form/mock/inventory"
import { useDeleteInventoryItemMutation, useGetInventoryItemByIdQuery, useUpdateInventoryItemMutation } from "@/state/api"
import { toast } from "sonner"
import { ChevronLeft } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function UpdateIngredientPage() {
  const router = useRouter()
  const params = useParams()
  const pathname = usePathname()
  const id = params.id as string
  const { data: itemData, isLoading: isFetching } = useGetInventoryItemByIdQuery(id)
  const [updateInventoryItem, { isLoading: isUpdating }] = useUpdateInventoryItemMutation()
  const [deleteInventoryItem, { isLoading: isDeleting }] = useDeleteInventoryItemMutation()

  const inventoryListPath = pathname.includes("/manager/")
    ? "/manager/inventory/ingredient"
    : pathname.includes("/warehouse/")
      ? "/warehouse/inventory/ingredient"
      : pathname.includes("/supplier/")
        ? "/supplier/inventory/ingredient"
        : "/dashboard/ingredient"

  const handleUpdate = async (data: any) => {
    try {
      await updateInventoryItem({ id, data }).unwrap()
      toast.success("Cập nhật nguyên liệu thành công")
      router.back()
    } catch (error) {
      console.error("Failed to update ingredient:", error)
      toast.error("Có lỗi xảy ra khi cập nhật nguyên liệu")
    }
  }

  const handleDelete = async () => {
    try {
      await deleteInventoryItem(id).unwrap()
      toast.success("Xóa nguyên liệu thành công")
      router.back()
    } catch (error) {
      console.error("Failed to delete ingredient:", error)
      toast.error("Có lỗi xảy ra khi xóa nguyên liệu")
    }
  }

  if (isFetching) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!itemData) {
    return (
      <div className="flex flex-col items-center justify-center h-96 gap-4">
        <p className="text-muted-foreground">Không tìm thấy nguyên liệu</p>
        <Button onClick={() => router.back()}>Quay lại</Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* <div className="flex items-center gap-4">
        <Button
          variant="outline"
          size="icon"
          onClick={() => router.back()}
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Cập nhật nguyên liệu</h1>
          <p className="text-muted-foreground">
            Chỉnh sửa thông tin nguyên liệu
          </p>
        </div>
      </div> */}

      <InventoryItemForm
        mode="update"
        initialValues={itemData}
        onSuccess={handleUpdate}
        onDelete={handleDelete}
        onCancel={() => router.back()}
        isLoading={isUpdating}
        submitText="Lưu thay đổi"
      />
    </div>
  )
}

export function UpdateIngredientPageX({ params }: { params: { id: string } }) {
  const router = useRouter()
  const pathname = usePathname()
  const { id } = params
  const { data: itemData, isLoading: isFetching } = useGetInventoryItemByIdQuery(id)
  // const { data: meData } = useGetMeQuery()
  const [updateInventoryItem, { isLoading: isUpdating }] = useUpdateInventoryItemMutation()
  const [deleteInventoryItem, { isLoading: isDeleting }] = useDeleteInventoryItemMutation()

  const organizationId = itemData?.organizationId // meData?.dbUser?.organizationId
  const inventoryListPath = pathname.includes("/manager/")
    ? "/manager/inventory/ingredient"
    : pathname.includes("/warehouse/")
      ? "/warehouse/inventory/ingredient"
      : pathname.includes("/supplier/")
        ? "/supplier/inventory/ingredient"
        : "/dashboard/ingredient"

  const handleUpdate = async (data: any) => {
    try {
      await updateInventoryItem({ id, data }).unwrap()
      toast.success("Cập nhật nguyên liệu thành công")
      router.push("/warehouse/inventory/ingredient")
    } catch (error) {
      console.error("Failed to update ingredient:", error)
      toast.error("Có lỗi xảy ra khi cập nhật nguyên liệu")
    }
  }

  const handleDelete = async () => {
    try {
      await deleteInventoryItem(id).unwrap()
      toast.success("Xóa nguyên liệu thành công")
      router.push(inventoryListPath)
    } catch (error) {
      console.error("Failed to delete ingredient:", error)
      toast.error("Có lỗi xảy ra khi xóa nguyên liệu")
    }
  }

  if (isFetching) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!itemData) {
    return (
      <div className="flex flex-col items-center justify-center h-96 gap-4">
        <p className="text-muted-foreground">Không tìm thấy nguyên liệu</p>
        <Button onClick={() => router.back()}>Quay lại</Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button
          variant="outline"
          size="icon"
          onClick={() => router.back()}
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Cập nhật nguyên liệu</h1>
          <p className="text-muted-foreground">
            Chỉnh sửa thông tin nguyên liệu
          </p>
        </div>
      </div>

      <InventoryItemForm
        mode="update"
        organizationId={organizationId}
        initialValues={itemData}
        onSuccess={handleUpdate}
        onDelete={handleDelete}
        onCancel={() => router.back()}
        isLoading={isUpdating}
        submitText="Lưu thay đổi"
      />
    </div>
  )
}
