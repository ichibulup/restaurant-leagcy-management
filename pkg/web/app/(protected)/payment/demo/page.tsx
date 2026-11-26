import type { Metadata } from "next";
import PageComponent from "@/app/(protected)/payment/demo";

export const metadata: Metadata = {
  title: "Thanh toán thử",
};

export default function Page() {
  return <PageComponent />;
}
