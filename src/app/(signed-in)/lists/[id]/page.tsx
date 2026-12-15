import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import { addItem } from "@/app/actions/items";
import { DeleteList } from "@/components/DeleteList";
import { ItemRow } from "@/components/ItemRow";
import { Progress } from "@/components/Progress";
import { RenameList } from "@/components/RenameList";
import { TextForm } from "@/components/TextForm";
import { listColor } from "@/lib/list-color";
import { openItemsLabel } from "@/lib/open-items";
import { createClient, getCurrentUser } from "@/lib/supabase/server";

/** Postgres returns this code when the id in the URL isn't a valid uuid. */
const INVALID_ID = "22P02";

export default function ListPage({ params }: PageProps<"/lists/[id]">) {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 px-4 py-8">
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
        <h1 className="text-2xl font-semibold">List not found</h1>
        <p className="mt-2 text-muted">It may have been deleted, or the link may be wrong.</p>
      </div>
    );
  }

  const total = list.items.length;
  const open = list.items.filter((item) => !item.done).length;
  const color = listColor(list.id);

  return (
    <>
      <div
        className="rounded-xl border-l-4 px-4 py-3"
        style={{ borderColor: color, background: `color-mix(in srgb, ${color} 7%, transparent)` }}
      >
        {/* On a narrow screen, a long name takes the full width and the links move below it. */}
        <div className="flex flex-wrap items-start justify-between gap-x-4">
          <h1 className="min-w-0 pt-1.5 text-2xl font-semibold tracking-tight wrap-anywhere">
            {list.name}
          </h1>
          <div className="flex shrink-0 gap-4">
            <RenameList id={list.id} name={list.name} />
            <DeleteList id={list.id} name={list.name} itemCount={total} />
          </div>
        </div>
        <p className="mt-1 text-muted">{openItemsLabel(open)}</p>
        <Progress done={total - open} total={total} color={color} />
      </div>
      <TextForm
        action={addItem.bind(null, list.id)}
        label="New item"
        placeholder="New item, e.g. Milk"
        submitLabel="Add"
      />
      {total > 0 && open === 0 && (
        <p role="status" className="all-done card p-4 text-center font-semibold">
          All done. Nice work.
        </p>
      )}
      {total === 0 ? (
        <p className="card text-muted">No items yet. Add your first one above.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {list.items.map((item) => (
            <ItemRow key={item.id} item={item} />
          ))}
        </ul>
      )}
    </>
  );
}
