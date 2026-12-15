import type { Metadata } from "next";

import { AuthForm } from "@/components/AuthForm";
import { AuthScene } from "@/components/AuthScene";

export const metadata: Metadata = { title: "Log in · Baraka To-Do" };

export default function LoginPage() {
  return (
    <AuthScene>
      <AuthForm mode="login" />
    </AuthScene>
  );
}
