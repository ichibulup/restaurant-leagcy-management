"use client"

import React from "react"
import { useRouter, usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"
import { ChevronLeft } from "lucide-react"
import { useCreateInventoryItemMutation } from "@/state/api"
import { InventoryItemForm } from "@/components/form/mock/inventory"
import { useOrganization } from "@/hooks/use-organization"

export default function CreateIngredientPage() {
  const router = useRouter()
	const pathname = usePathname()
	const { organization } = useOrganization()
  const [
		createInventoryItem,
		{ isLoading }
	] = useCreateInventoryItemMutation()

	const organizationId = organization?.id // "2c41b63e-4a3f-4e96-bb24-9781786ae2cf"

  const handleCreate = async (data: any) => {
    try {
      // Ensure dates are properly formatted if needed, though the form handles it mostly.
      // The API expects camelCase which the form provides.
      await createInventoryItem(data).unwrap()
      toast.success("Tạo nguyên liệu thành công")
      router.back()
    } catch (error) {
      console.error("Failed to create ingredient:", error)
      toast.error("Có lỗi xảy ra khi tạo nguyên liệu")
    }
  }

  if (!organizationId) {
    return (
      <div className="flex flex-col items-center justify-center h-96 gap-4">
        <p className="text-muted-foreground">Không xác định được organization</p>
        <Button onClick={() => router.back()}>Quay lại</Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
			<InventoryItemForm
        mode="create"
        organizationId={organizationId}
        onSuccess={handleCreate}
        onCancel={() => router.back()}
        isLoading={isLoading}
        submitText="Tạo mới"
      />
      {/* <div className="flex items-center gap-4">
        <Button
          variant="outline"
          size="icon"
          onClick={() => router.back()}
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
      </div> */}

        {/*<div>*/}
        {/*  <h1 className="text-3xl font-bold tracking-tight">Thêm nguyên liệu mới</h1>*/}
        {/*  <p className="text-muted-foreground">*/}
        {/*    Tạo mới nguyên liệu để quản lý trong kho*/}
        {/*  </p>*/}
        {/*</div>*/}

      {/* <InventoryItemForm
        mode="create"
        onSuccess={handleCreate}
        onCancel={() => router.back()}
        isLoading={isLoading}
        submitText="Tạo mới"
      /> */}
    </div>
  )
}
