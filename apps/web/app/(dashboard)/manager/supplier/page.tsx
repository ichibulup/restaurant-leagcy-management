import type { Metadata } from "next";
import SuppliersPage from "@/app/(dashboard)/dashboard/supplier";

export const metadata: Metadata = {
  title: "Nhà cung cấp",
  description: "Quản lý nhà cung cấp và các mặt hàng liên quan",
};

export default function Page() {
  return <SuppliersPage />;
}