import type { Metadata } from "next";
import PageComponent from "@/app/(customer)/restaurant/[id]";

export const metadata: Metadata = {
  title: "Nhà hàng",
};

export default function Page() {
  return <PageComponent />;
}
