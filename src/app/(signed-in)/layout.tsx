import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import { AppHeader } from "@/components/AppHeader";
import { getCurrentUser } from "@/lib/supabase/server";

/**
 * Header and log-out button for every signed-in page. Put those pages in this folder.
 * Layouts don't re-run on every navigation, so each page must still check the user itself.
 */
export default function SignedInLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <Suspense fallback={<div className="h-[69px] border-b border-line bg-surface" />}>
        <Header />
      </Suspense>
      {children}
    </>
  );
}

async function Header() {
  await connection(); // per-user data: always render at request time
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return <AppHeader email={user.email} />;
}
