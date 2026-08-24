import type { Metadata } from "next";
import { RegisterForm } from "@/components/form/auth/sign-up-form";

export const metadata: Metadata = {
  title: "Đăng ký",
};

export default function SignUpPage() {
  return <RegisterForm />;
}
