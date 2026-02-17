import type { Metadata } from "next";
import VisitorOrdersPage from "@/app/(customer)/visitor/order";

export const metadata: Metadata = {
  title: "Đơn hàng của tôi",
  description: "Theo dõi trạng thái đơn hàng và lịch sử mua hàng của bạn.",
};

export default function Page() {
  return <VisitorOrdersPage />;
}
