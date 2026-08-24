import type { Metadata } from "next";
import PageComponent from "@/app/(staff)/employee/table";

export const metadata: Metadata = {
  title: "Table",
};

export default function Page() {
  return <PageComponent />;
}
