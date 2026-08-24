import type { Metadata } from "next";
import PageComponent from "@/app/(protected)/protected";

export const metadata: Metadata = {
  title: "Bảo vệ",
};

export default function Page() {
  return <PageComponent />;
}
