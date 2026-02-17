import type { Metadata } from "next";
import PageComponent from "@/app/(protected)/payment/failure";

export const metadata: Metadata = {
  title: "Thanh toán thất bại",
};

export default function Page() {
  return <PageComponent />;
}
