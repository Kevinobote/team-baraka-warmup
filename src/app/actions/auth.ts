"use server";

import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import {
  field,
  validateCredentials,
  validateNewPassword,
  type FormState,
} from "@/lib/validation";

/** The message for a failure that isn't about what the user typed. */
function serviceProblem(error: { status?: number; code?: string }): string {
  if (error.status === 429) return "Too many attempts. Wait a minute and try again.";
  console.error("Supabase auth failed:", error.status, error.code);
  return "Something went wrong on our side. Please try again.";
}

export async function signUp(_prev: FormState, form: FormData): Promise<FormState> {
  const email = field(form, "email").trim().toLowerCase();
  const password = field(form, "password");

  const invalid = validateCredentials(email, password) ?? validateNewPassword(password);
  if (invalid) return { error: invalid, email };

  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({ email, password });
  if (error) return { error: signUpProblem(error), email };
  redirect("/"); // Email confirmation is off, so signing up also logs the user in.
}

function signUpProblem(error: { status?: number; code?: string }): string {
  switch (error.code) {
    case "user_already_exists":
      return "An account with this email already exists. Log in instead.";
    case "email_address_invalid":
    case "validation_failed":
      return "That email address can't be used. Try a different one.";
    case "weak_password":
      return "That password is too weak. Try a longer one.";
    default:
      return serviceProblem(error);
  }
}

export async function logIn(_prev: FormState, form: FormData): Promise<FormState> {
  const email = field(form, "email").trim().toLowerCase();
  const password = field(form, "password");

  const invalid = validateCredentials(email, password);
  if (invalid) return { error: invalid, email };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    // Supabase uses one code for an unknown email and a wrong password, so this doesn't reveal which.
    const wrongDetails = error.code === "invalid_credentials";
    return { error: wrongDetails ? "Wrong email or password." : serviceProblem(error), email };
  }
  redirect("/");
}

export async function logOut(): Promise<void> {
  const supabase = await createClient();
  // "local" logs out this browser only. The default would log the user out on every device.
  await supabase.auth.signOut({ scope: "local" });
  redirect("/login");
}
