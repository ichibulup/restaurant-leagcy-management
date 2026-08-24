import type { Metadata } from "next";
import { Suspense } from "react";
import PageComponent from "@/app/(protected)/payment/success";

export const metadata: Metadata = {
  title: "Thanh toán thành công",
};

export default function Page() {
  return (
    <Suspense fallback={null}>
      <PageComponent />
    </Suspense>
  );
}
