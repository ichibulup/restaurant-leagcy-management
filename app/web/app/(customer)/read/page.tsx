import type { Metadata } from "next";
import ContactPage from "@/app/(customer)/read";

export const metadata: Metadata = {
  title: "Đọc",
  description: "Liên hệ với nhà hàng để được hỗ trợ nhanh nhất.",
};

export default function Page() {
  return <ContactPage />;
}
