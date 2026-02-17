import type { Metadata } from "next";
import { Suspense } from "react";
import { appGlobal } from "@/lib/constants";
import MenuPage from "@/app/(customer)/menu";

export const metadata: Metadata = {
  title: "Thực đơn",
  description: `Khám phá thực đơn tại ${appGlobal.name}.`,
};

export default function Page() {
  return (
    <Suspense fallback={null}>
      <MenuPage />
    </Suspense>
  )
}
