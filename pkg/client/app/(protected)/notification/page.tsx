import type { Metadata } from "next";
import PageComponent from "@/app/(protected)/notification";

export const metadata: Metadata = {
  title: "Thông báo",
};

export default function Page() {
  return <PageComponent />;
}
