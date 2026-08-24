import type { Metadata } from "next";
import { appGlobal } from "@/lib/constants";
import CartPage from "@/app/(customer)/cart";

export const metadata: Metadata = {
  title: "Giỏ hàng",
  description: `Giỏ hàng của bạn tại ${appGlobal.name}.`,
};

export default function Page() {
  return (
    <CartPage />
  )
}
