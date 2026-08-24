import type { Metadata } from "next";
import { Suspense } from "react";
import { appGlobal } from "@/lib/constants";
import PurchaseOrderHistoryPage from "@/app/(dashboard)/dashboard/warehouse/order";

export const metadata: Metadata = {
  title: "Lịch sử đơn hàng",
  description: `Xem lịch sử đơn hàng tại ${appGlobal.name}.`,
};

export default function SupplierPurchaseOrderHistoryPage() {
  return (
    <Suspense fallback={null}>
      <PurchaseOrderHistoryPage />
    </Suspense>
  )
}
