"use server";

import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import { field, validateCredentials, type FormState } from "@/lib/validation";

/** A message for failures that aren't the user's fault, or null. */
function serviceProblem(error: { status?: number }): string | null {
  if (error.status === 429) return "Too many attempts. Wait a minute and try again.";
  if (!error.status || error.status >= 500) {
    return "Something went wrong on our side. Please try again.";
  }
  return null;
}

export async function logIn(_prev: FormState, form: FormData): Promise<FormState> {
  const email = field(form, "email").trim().toLowerCase();
  const password = field(form, "password");

  const invalid = validateCredentials(email, password);
  if (invalid) return { error: invalid, email };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    // Same message for an unknown email and a wrong password, so it doesn't reveal who has an account.
    return { error: serviceProblem(error) ?? "Wrong email or password.", email };
  }
  redirect("/");
}

export async function logOut(): Promise<void> {
  const supabase = await createClient();
  // "local" logs out this browser only. The default would log the user out on every device.
  await supabase.auth.signOut({ scope: "local" });
  redirect("/login");
}
