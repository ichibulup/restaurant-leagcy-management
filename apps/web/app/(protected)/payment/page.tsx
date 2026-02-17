import type { Metadata } from "next";
import PageComponent from "@/app/(protected)/payment";

export const metadata: Metadata = {
  title: "Thanh toán",
};

export default function Page() {
  return <PageComponent />;
}
