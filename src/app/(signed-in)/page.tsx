import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import { createList } from "@/app/actions/lists";
import { Progress } from "@/components/Progress";
import { TextForm } from "@/components/TextForm";
import { listColor } from "@/lib/list-color";
import { openItemsLabel } from "@/lib/open-items";
import { createClient, getCurrentUser } from "@/lib/supabase/server";

export default function ListsPage() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 px-4 py-8">
      <h1 className="text-2xl font-semibold tracking-tight">Your lists</h1>
      <Suspense fallback={<p className="text-muted">Loading…</p>}>
        <Lists />
      </Suspense>
    </main>
  );
}

async function Lists() {
  await connection(); // per-user data: always render at request time
  if (!(await getCurrentUser())) redirect("/login");

  const supabase = await createClient();
  // No user filter needed: the database only returns the signed-in user's own lists.
  const { data: lists, error } = await supabase
    .from("lists")
    // The database counts each list's items, all and open; a list with none still shows up.
    .select("id, name, total:items(count), open:items(count)")
    .eq("open.done", false)
    .order("created_at", { ascending: true });
  if (error) console.error("Loading lists failed:", error.message);

  return (
    <>
      <TextForm
        action={createList}
        label="New list name"
        placeholder="New list, e.g. Groceries"
        submitLabel="Create list"
      />
      {error && (
        <p role="alert" className="error">
          Couldn&apos;t load your lists. Refresh the page to try again.
        </p>
      )}
      {lists?.length === 0 && (
        <p className="card text-muted">No lists yet. Create your first one above.</p>
      )}
      {lists && lists.length > 0 && (
        <ul className="flex flex-col gap-3">
          {lists.map((list) => {
            const total = list.total[0]?.count ?? 0;
            const open = list.open[0]?.count ?? 0;
            const color = listColor(list.id);
            return (
              <li key={list.id}>
                <Link
                  href={`/lists/${list.id}`}
                  className="card card-link block border-l-4 p-4 font-medium wrap-anywhere"
                  style={{ borderLeftColor: color }}
                >
                  {list.name}
                  <span className="mt-1 block text-sm font-normal text-muted">
                    {openItemsLabel(open)}
                  </span>
                  <Progress done={total - open} total={total} color={color} />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
