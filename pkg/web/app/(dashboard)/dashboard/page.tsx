import type { Metadata } from "next";
import DashboardPage from "@/app/(dashboard)/dashboard";

export const metadata: Metadata = {
  title: "Bảng điều khiển",
};

export default function Page() {
  return <DashboardPage />;
}
