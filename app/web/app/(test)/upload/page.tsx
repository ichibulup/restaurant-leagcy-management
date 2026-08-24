import type { Metadata } from "next";
import PageComponent from "@/app/(test)/upload";

export const metadata: Metadata = {
  title: "Upload",
};

export default function Page() {
  return <PageComponent />;
}
