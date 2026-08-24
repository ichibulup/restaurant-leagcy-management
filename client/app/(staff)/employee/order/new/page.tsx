import type { Metadata } from "next";
import PageComponent from "@/app/(staff)/employee/order/new";

export const metadata: Metadata = {
  title: "New",
};

export default function Page() {
  return <PageComponent />;
}
