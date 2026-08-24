import type { Metadata } from "next";
import PageComponent from "@/app/(staff)/employee/order";

export const metadata: Metadata = {
  title: "Order",
};

export default function Page() {
  return <PageComponent />;
}
