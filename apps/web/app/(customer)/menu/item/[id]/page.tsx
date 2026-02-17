import type { Metadata } from "next";
import MenuItemDetailPage from "@/app/(customer)/menu/item/[id]";

export const metadata: Metadata = {
  title: "Chi tiết món ăn",
  description: "Thông tin chi tiết món ăn, giá bán và gợi ý phù hợp.",
};

export default function Page() {
  return <MenuItemDetailPage />;
}
