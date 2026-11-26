import type { Metadata } from "next";
import PageComponent from "@/app/(protected)/message/[id]";

export const metadata: Metadata = {
  title: "Tin nhắn",
};

export default function Page() {
  return <PageComponent />;
}
