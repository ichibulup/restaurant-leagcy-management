import type { Metadata } from "next";
import { ResetPasswordForm } from "@/components/form/auth/reset-password-form";

export const metadata: Metadata = {
  title: "Đặt lại mật khẩu",
};

export default function ResetPasswordPage() {
  return <ResetPasswordForm />;
}
