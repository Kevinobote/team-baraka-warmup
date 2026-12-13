import type { NextRequest } from "next/server";

import { updateSession } from "@/lib/supabase/session";

/** Runs before every page and form submission (Next.js used to call this file middleware.ts). */
export async function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  // Skip static files, which don't need a session.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
