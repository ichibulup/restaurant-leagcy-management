import type { Metadata } from "next";
import VisitorReservationsPage from "@/app/(customer)/visitor/reservation";

export const metadata: Metadata = {
  title: "Đặt bàn của tôi",
  description: "Theo dõi lịch đặt bàn, cập nhật và quản lý trạng thái đặt bàn.",
};

export default function Page() {
  return <VisitorReservationsPage />;
}
