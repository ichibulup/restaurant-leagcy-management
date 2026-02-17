import type { Metadata } from "next";
import ProfilePage from "@/app/(protected)/profile";

export const metadata: Metadata = {
  title: "Profile",
};

export default function Page() {
  return <ProfilePage />;
}
