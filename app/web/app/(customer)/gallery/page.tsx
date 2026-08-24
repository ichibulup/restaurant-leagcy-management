import type { Metadata } from "next";
import GalleryPage from "@/app/(customer)/gallery";

export const metadata: Metadata = {
  title: "Thư viện ảnh",
  description: "Khám phá hình ảnh món ăn, không gian và sự kiện nhà hàng.",
};

export default function Page() {
  return <GalleryPage />;
}
