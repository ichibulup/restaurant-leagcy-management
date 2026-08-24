import type { Metadata } from "next"
import CreateIngredientPage from "@/app/(dashboard)/dashboard/ingredient/create"
import { Suspense } from "react"

export const metadata: Metadata = {
  title: "Thêm nguyên liệu",
  description: "Quản lý nguyên liệu trong kho hàng của bạn.",
}

export default function InventoryIngredientPage() {
  return (
    <Suspense fallback={null}>
      <CreateIngredientPage />
    </Suspense>
  )
}