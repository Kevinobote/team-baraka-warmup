import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import { getCurrentUser } from "@/lib/supabase/server";

export default function ListsPage() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 px-4 py-8">
      <Suspense fallback={<p className="text-muted">Loading…</p>}>
        <Lists />
      </Suspense>
    </main>
  );
}

async function Lists() {
  await connection(); // per-user data: always render at request time
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  // Issue #7 replaces this with the user's lists.
  return (
    <>
      <h1 className="text-2xl font-semibold">Your lists</h1>
      <p className="card text-muted">Your lists will appear here soon.</p>
    </>
  );
}
