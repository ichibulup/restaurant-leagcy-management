import type { Metadata } from "next";
import BlogPage from "@/app/(customer)/blog";

export const metadata: Metadata = {
  title: "Bài đăng",
  description: "Tin tức, xu hướng và câu chuyện ẩm thực.",
};

export default function Page() {
  return <BlogPage />;
}
