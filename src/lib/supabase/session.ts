import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

import { supabaseEnv } from "@/lib/supabase/env";

/** Pages for signed-out visitors. Every other page needs a signed-in user. */
const SIGNED_OUT_PAGES = ["/login", "/signup"];

/** Renews the session cookie if it has expired, then redirects visitors who are on the wrong page. */
export async function updateSession(request: NextRequest): Promise<NextResponse> {
  const { url, key } = supabaseEnv();
  let response = NextResponse.next({ request });

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        // Update the request so the page sees the new session, and the response so the browser keeps it.
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
        // These stop any cache from storing one user's session and serving it to someone else.
        Object.entries(headers).forEach(([name, value]) => response.headers.set(name, value));
      },
    },
  });

  // Verifies the session, renewing it first if it has expired.
  const { data } = await supabase.auth.getClaims();
  const signedIn = Boolean(data?.claims);

  // Form submissions pass through: redirecting one would re-send the form to the other page.
  // Server Actions check the user themselves.
  const isPageLoad = request.method === "GET" || request.method === "HEAD";
  const onSignedOutPage = SIGNED_OUT_PAGES.includes(request.nextUrl.pathname);
  if (!isPageLoad || signedIn !== onSignedOutPage) return response;

  return redirectTo(signedIn ? "/" : "/login", request, response);
}

/** Redirects, keeping any session cookies and cache headers already set on the response. */
function redirectTo(path: string, request: NextRequest, response: NextResponse): NextResponse {
  const redirect = NextResponse.redirect(new URL(path, request.url));
  response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
  for (const name of ["cache-control", "expires", "pragma"]) {
    const value = response.headers.get(name);
    if (value) redirect.headers.set(name, value);
  }
  return redirect;
}
