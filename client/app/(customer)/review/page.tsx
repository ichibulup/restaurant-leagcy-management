import type { Metadata } from "next";
import ReviewsPage from "@/app/(customer)/review";

export const metadata: Metadata = {
  title: "Đánh giá",
  description: "Xem đánh giá từ khách hàng và chia sẻ trải nghiệm của bạn.",
};

export default function Page() {
  return <ReviewsPage />;
}
