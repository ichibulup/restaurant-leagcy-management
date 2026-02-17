import type { Metadata } from "next";
import { VerifyEmailForm } from "@/components/form/auth/verify-email-form";

export const metadata: Metadata = {
  title: "Xác thực email",
};

export default function VerifyEmailPage() {
  return <VerifyEmailForm />;
}
