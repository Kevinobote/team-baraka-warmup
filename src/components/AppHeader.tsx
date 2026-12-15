import Link from "next/link";

import { logOut } from "@/app/actions/auth";

export function AppHeader({ email }: { email: string }) {
  return (
    <header className="border-b border-line bg-surface">
      <div className="mx-auto flex max-w-2xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="inline-flex min-h-11 items-center text-lg font-semibold tracking-tight">
          Baraka To-Do
        </Link>
        <div className="flex min-w-0 items-center gap-3">
          <span className="hidden truncate text-sm text-muted sm:inline">{email}</span>
          <form action={logOut}>
            <button type="submit" className="btn-ghost">
              Log out
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
