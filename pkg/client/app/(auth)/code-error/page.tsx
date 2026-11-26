import type { Metadata } from "next";
import AuthCodeErrorPage from "@/app/(auth)/code-error";

export const metadata: Metadata = {
  title: "Lỗi Code",
};

export default function Page() {
  return (
    <AuthCodeErrorPage />
  )
}
