import { Suspense } from "react"
import type { Metadata } from "next"
import UpdateIngredientPage from "@/app/(dashboard)/dashboard/ingredient/update"

export const metadata: Metadata = {
  title: "Cập nhật nguyên liệu",
  description: "Cập nhật thông tin nguyên liệu trong kho hàng của bạn.",
}

export default function Page() {
  return (
    <Suspense fallback={null}>
      <UpdateIngredientPage />
    </Suspense>
  )
}