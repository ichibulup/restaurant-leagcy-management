import type { Metadata } from "next";
import PageComponent from "@/app/(customer)/restaurant";

export const metadata: Metadata = {
  title: "Nhà hàng",
};

export default function Page() {
  return <PageComponent />;
}
