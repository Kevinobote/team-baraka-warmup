"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { createClient, getCurrentUser } from "@/lib/supabase/server";
import { field, ITEM_TEXT_MAX, validateText, type FormState } from "@/lib/validation";

export async function addItem(
  listId: string,
  _prev: FormState,
  form: FormData,
): Promise<FormState> {
  const text = field(form, "text").trim();
  const invalid = validateText(text, "item", ITEM_TEXT_MAX);
  if (invalid) return { error: invalid, text };

  if (!(await getCurrentUser())) redirect("/login");

  const supabase = await createClient();
  // The database refuses this unless the list belongs to the signed-in user.
  const { error } = await supabase.from("items").insert({ list_id: listId, text });
  if (error) {
    console.error("Adding an item failed:", error.message);
    return { error: "Couldn't add the item. Please try again.", text };
  }

  revalidatePath(`/lists/${listId}`);
  return {};
}

export async function editItem(
  itemId: string,
  _prev: FormState,
  form: FormData,
): Promise<FormState> {
  const text = field(form, "text").trim();
  const invalid = validateText(text, "item", ITEM_TEXT_MAX);
  if (invalid) return { error: invalid, text };

  if (!(await getCurrentUser())) redirect("/login");

  const supabase = await createClient();
  // The database only lets users change their own items, so someone else's matches nothing.
  const { data: item, error } = await supabase
    .from("items")
    .update({ text })
    .eq("id", itemId)
    .select("list_id")
    .maybeSingle();
  if (error) {
    console.error("Editing an item failed:", error.message);
    return { error: "Couldn't save the change. Please try again.", text };
  }
  if (!item) return { error: "This item no longer exists. Refresh the page.", text };

  revalidatePath(`/lists/${item.list_id}`);
  return {};
}
