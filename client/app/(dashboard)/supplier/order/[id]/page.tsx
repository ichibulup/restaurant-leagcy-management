import type { Metadata } from "next";
import { Suspense } from "react";
import { appGlobal } from "@/lib/constants";
import PurchaseOrderDetail from "@/app/(dashboard)/dashboard/warehouse/order/detail"

export const metadata: Metadata = {
  title: "Lịch sử đơn hàng",
  description: `Xem lịch sử đơn hàng tại ${appGlobal.name}.`,
};

export default function SupplierOrderHistoryDetailPage() {
  return (
    <Suspense fallback={null}>
      <PurchaseOrderDetail />
    </Suspense>
  )
}
