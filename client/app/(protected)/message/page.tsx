import type { Metadata } from "next";
import PageComponent from "@/app/(protected)/message";

export const metadata: Metadata = {
  title: "Tin nhắn",
};

export default function Page() {
  return <PageComponent />;
}
