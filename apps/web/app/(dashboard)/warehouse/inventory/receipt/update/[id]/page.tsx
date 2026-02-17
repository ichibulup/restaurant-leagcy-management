"use client"

import React from "react"
import { useRouter, useParams } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { WarehouseReceiptForm } from "@/components/form/mock/warehouse"
import { useGetWarehouseReceiptByIdQuery, useUpdateWarehouseReceiptMutation } from "@/state/api"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"

export default function UpdateWarehouseReceiptPage() {
  const router = useRouter()
  const params = useParams()
  const id = params.id as string

  const { data: receipt, isLoading: isFetching } = useGetWarehouseReceiptByIdQuery(id)
  const [updateReceipt, { isLoading: isUpdating }] = useUpdateWarehouseReceiptMutation()

  const handleSubmit = async (values: any) => {
    try {
      console.log("Submitting updated receipt values:", values)
      await updateReceipt({ id, data: values }).unwrap()
      toast.success("Cập nhật phiếu nhập kho thành công")
      router.push("/warehouse/inventory/receipt")
    } catch (error) {
      console.error("Failed to update receipt:", error)
      toast.error("Có lỗi xảy ra khi cập nhật phiếu nhập kho")
    }
  }

  if (isFetching) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Skeleton className="h-10 w-10 rounded-md" />
          <div className="space-y-2">
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-4 w-48" />
          </div>
        </div>
        <Card>
          <CardHeader>
            <Skeleton className="h-8 w-48 mb-2" />
            <Skeleton className="h-4 w-96" />
          </CardHeader>
          <CardContent>
            <div className="space-y-8">
              <div className="grid grid-cols-2 gap-6">
                <Skeleton className="h-10" />
                <Skeleton className="h-10" />
                <Skeleton className="h-10" />
                <Skeleton className="h-10" />
              </div>
              <Skeleton className="h-32" />
              <Skeleton className="h-64" />
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <WarehouseReceiptForm
        mode="update"
        initialValues={receipt}
        onSubmit={handleSubmit}
        isLoading={isUpdating}
      />
    </div>
  )
}
