import type { Metadata } from "next";

import { AuthForm } from "@/components/AuthForm";
import { AuthScene } from "@/components/AuthScene";

export const metadata: Metadata = { title: "Sign up · Baraka To-Do" };

export default function SignupPage() {
  return (
    <AuthScene>
      <AuthForm mode="signup" />
    </AuthScene>
  );
}
