"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { createClient, getCurrentUser } from "@/lib/supabase/server";
import { field, LIST_NAME_MAX, validateText, type FormState } from "@/lib/validation";

export async function createList(_prev: FormState, form: FormData): Promise<FormState> {
  const name = field(form, "text").trim();
  const invalid = validateText(name, "list name", LIST_NAME_MAX);
  if (invalid) return { error: invalid, text: name };

  if (!(await getCurrentUser())) redirect("/login");

  const supabase = await createClient();
  // The database fills in the owner, and its rules stop anyone creating a list for someone else.
  const { error } = await supabase.from("lists").insert({ name });
  if (error) {
    console.error("Creating a list failed:", error.message);
    return { error: "Couldn't create the list. Please try again.", text: name };
  }

  revalidatePath("/");
  return {};
}
