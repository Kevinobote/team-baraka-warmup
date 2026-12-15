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

export async function renameList(listId: string, _prev: FormState, form: FormData): Promise<FormState> {
  const name = field(form, "text").trim();
  const invalid = validateText(name, "list name", LIST_NAME_MAX);
  if (invalid) return { error: invalid, text: name };

  if (!(await getCurrentUser())) redirect("/login");

  const supabase = await createClient();
  // If the database rules block the update, no row comes back and there may be no error.
  const { data, error } = await supabase
    .from("lists")
    .update({ name })
    .eq("id", listId)
    .select("id")
    .maybeSingle();

  if (error || !data) {
    console.error("Renaming a list failed:", error?.message ?? "no row updated");
    return { error: "Couldn't rename the list. Please try again.", text: name };
  }

  revalidatePath("/", "layout"); // refreshes both the list page and the home page
  return {};
}

export async function deleteList(listId: string): Promise<FormState> {
  if (!(await getCurrentUser())) redirect("/login");

  const supabase = await createClient();
  // The database deletes the list's items with it, and only lets users delete their own lists.
  // A list that's already gone isn't an error: the lists page is still the right place to go.
  const { error } = await supabase.from("lists").delete().eq("id", listId);
  if (error) {
    console.error("Deleting a list failed:", error.message);
    return { error: "Couldn't delete the list. Please try again." };
  }

  revalidatePath("/", "layout"); // so no page still shows the deleted list
  redirect("/");
}
