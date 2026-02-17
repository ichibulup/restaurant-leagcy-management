import type { Metadata } from "next";
import CustomerHomePage from "@/app/(customer)/custom";

export const metadata: Metadata = {
  title: "Khách hàng",
  description: "Khám phá ưu đãi, thực đơn và trải nghiệm dành cho khách hàng.",
};

export default function Page() {
  return <CustomerHomePage />;
}
