import type { Metadata } from "next"
import IngredientPage from "@/app/(dashboard)/dashboard/ingredient"
import { Suspense } from "react"

export const metadata: Metadata = {
  title: "Nguyên liệu",
  description: "Quản lý nguyên liệu trong kho hàng của bạn.",
}

export default function InventoryIngredientPage() {
  return (
    <Suspense fallback={null}>
      <IngredientPage />
    </Suspense>
  )
}