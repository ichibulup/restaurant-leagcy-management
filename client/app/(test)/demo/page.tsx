import type { Metadata } from "next";
import PageComponent from "@/app/(test)/demo";

export const metadata: Metadata = {
  title: "Demo",
};

export default function Page() {
  return <PageComponent />;
}
