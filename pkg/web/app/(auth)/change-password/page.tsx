import type { Metadata } from "next";
import { UpdatePasswordForm } from "@/components/form/auth/change-password-form";

export const metadata: Metadata = {
  title: "Thay đổi mật khẩu",
};

export default function ChangePasswordPage() {
  return <UpdatePasswordForm />;
}
