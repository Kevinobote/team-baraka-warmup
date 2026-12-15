import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import { addItem } from "@/app/actions/items";
import { ClothBorder } from "@/components/ClothBorder";
import { DeleteList } from "@/components/DeleteList";
import { ItemRow } from "@/components/ItemRow";
import { RenameList } from "@/components/RenameList";
import { TextForm } from "@/components/TextForm";
import { listCloth } from "@/lib/list-cloth";
import { openItemsLabel } from "@/lib/open-items";
import { createClient, getCurrentUser } from "@/lib/supabase/server";

/** Postgres returns this code when the id in the URL isn't a valid uuid. */
const INVALID_ID = "22P02";

export default function ListPage({ params }: PageProps<"/lists/[id]">) {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-4 px-4 pt-2 pb-12">
      <Link href="/" className="link inline-flex min-h-11 items-center self-start">
        ← All lists
      </Link>
      <Suspense fallback={<p className="text-muted">Loading…</p>}>
        <List params={params} />
      </Suspense>
    </main>
  );
}

async function List({ params }: Pick<PageProps<"/lists/[id]">, "params">) {
  await connection(); // per-user data: always render at request time
  const { id } = await params;
  if (!(await getCurrentUser())) redirect("/login");

  const supabase = await createClient();
  // Someone else's list looks exactly like one that doesn't exist: the database returns nothing.
  const { data: list, error } = await supabase
    .from("lists")
    .select("id, name, items(id, text, done)")
    .eq("id", id)
    // Open items first, done ones at the bottom, each group oldest first.
    .order("done", { referencedTable: "items", ascending: true })
    .order("created_at", { referencedTable: "items", ascending: true })
    .maybeSingle();

  if (error && error.code !== INVALID_ID) {
    console.error("Loading a list failed:", error.message);
    return (
      <p role="alert" className="error">
        Couldn&apos;t load this list. Refresh the page to try again.
      </p>
    );
  }
  if (!list) {
    return (
      <div className="card">
        <h1 className="font-display text-3xl font-bold">List not found</h1>
        <p className="mt-2 text-muted">It may have been deleted, or the link may be wrong.</p>
      </div>
    );
  }

  const total = list.items.length;
  const open = list.items.filter((item) => !item.done).length;

  return (
    <div
      {...listCloth(list.id)}
      className="grid gap-6 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:items-start lg:gap-10"
    >
      <div className="cloth lg:sticky lg:top-6">
        <div aria-hidden className="cloth-field hidden h-36 lg:block" />
        <div className="px-5 pt-5 pb-2">
          <h1 className="font-display text-3xl leading-tight font-bold wrap-anywhere sm:text-4xl">
            {list.name}
          </h1>
          <p className="mt-3 flex flex-wrap justify-between gap-x-4 tabular-nums">
            <span>{openItemsLabel(open)}</span>
            {total > 0 && (
              <span>
                {total - open} of {total} done
              </span>
            )}
          </p>
          <div className="mt-2 flex gap-5">
            <RenameList id={list.id} name={list.name} />
            <DeleteList id={list.id} name={list.name} itemCount={total} />
          </div>
        </div>
        <ClothBorder done={total - open} total={total} />
      </div>
      <div className="flex min-w-0 flex-col gap-6">
        <TextForm
          action={addItem.bind(null, list.id)}
          label="New item"
          placeholder="e.g. Call Mum, or 2 kg rice"
          submitLabel="Add"
        />
        {total > 0 && open === 0 && (
          <p role="status" className="all-done font-display text-2xl font-bold">
            All done. Nice work.
          </p>
        )}
        {total === 0 ? (
          <p className="text-muted">No items yet. Add your first one above.</p>
        ) : (
          <ul className="divide-y divide-line rounded-md border border-line bg-surface">
            {list.items.map((item) => (
              <ItemRow key={item.id} item={item} />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
