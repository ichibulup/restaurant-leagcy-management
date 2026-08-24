import type { Metadata } from "next";
import BookingPage from "@/app/(customer)/booking";

export const metadata: Metadata = {
  title: "Đặt bàn",
  description: "Đặt bàn trực tuyến nhanh chóng và thuận tiện.",
};

export default function Page() {
  return <BookingPage />;
}
