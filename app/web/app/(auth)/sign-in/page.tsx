import type { Metadata } from "next";
import { LoginForm } from "@/components/form/auth/sign-in-form";

export const metadata: Metadata = {
  title: "Đăng nhập",
};

export default function SignInPage() {
  return <LoginForm />;
}
