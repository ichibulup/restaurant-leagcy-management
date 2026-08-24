import type { Metadata } from "next";
import PageComponent from "@/app/(staff)/employee";

export const metadata: Metadata = {
  title: "Employee",
};

export default function Page() {
  return <PageComponent />;
}
