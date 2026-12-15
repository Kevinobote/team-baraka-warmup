import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import { createList } from "@/app/actions/lists";
import { ClothBorder } from "@/components/ClothBorder";
import { TextForm } from "@/components/TextForm";
import { listCloth } from "@/lib/list-cloth";
import { openItemsLabel } from "@/lib/open-items";
import { createClient, getCurrentUser } from "@/lib/supabase/server";

export default function ListsPage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 py-8">
      <div>
        <h1 className="font-display text-4xl font-bold sm:text-5xl">Your lists</h1>
        <p className="mt-2 text-muted">
          Make a list for anything: work, shopping, a trip. Open it to add items, and tick them off as
          you finish.
        </p>
      </div>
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
      <div className="max-w-xl">
        <TextForm
          action={createList}
          label="New list name"
          placeholder="e.g. Work or Groceries"
          submitLabel="Create list"
        />
      </div>
      {error && (
        <p role="alert" className="error">
          Couldn&apos;t load your lists. Refresh the page to try again.
        </p>
      )}
      {lists?.length === 0 && (
        <div className="max-w-xl overflow-hidden rounded-xs border border-line bg-surface">
          <p className="p-5 text-muted">No lists yet. Create your first one above.</p>
          <ClothBorder done={0} total={0} />
        </div>
      )}
      {lists && lists.length > 0 && (
        <ul className="mt-2 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {lists.map((list) => {
            const total = list.total[0]?.count ?? 0;
            const open = list.open[0]?.count ?? 0;
            return (
              <li key={list.id}>
                <Link
                  href={`/lists/${list.id}`}
                  {...listCloth(list.id)}
                  className="cloth card-link flex h-full flex-col justify-between gap-6"
                >
                  <span className="px-5 pt-5 font-display text-2xl leading-tight font-bold wrap-anywhere">
                    {list.name}
                  </span>
                  <span>
                    <span className="flex flex-wrap justify-between gap-x-4 px-5 pb-4 tabular-nums">
                      <span>{openItemsLabel(open)}</span>
                      {total > 0 && (
                        <span>
                          {total - open} of {total} done
                        </span>
                      )}
                    </span>
                    <ClothBorder done={total - open} total={total} />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
