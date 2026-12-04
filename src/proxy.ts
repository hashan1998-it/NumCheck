import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

import { getSupabaseEnv, isSupabaseConfigured } from "@/lib/supabase/env";

/**
 * This runs before every page loads and keeps the visitor signed in. A login
 * session has to be renewed about once an hour, and pages cannot save the
 * renewed one because Next.js does not let them write cookies. The new cookies
 * go to the page and to the browser, so both use the same session. Supabase
 * also sends headers that forbid storing this response, and without them a
 * server in between could hand one visitor's session to somebody else.
 */
export async function proxy(request: NextRequest): Promise<NextResponse> {
  let response = NextResponse.next({ request });

  if (!isSupabaseConfigured()) {
    return response;
  }

  const { url, publishableKey } = getSupabaseEnv();
  const supabase = createServerClient(url, publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value),
        );
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
        Object.entries(headers).forEach(([name, value]) =>
          response.headers.set(name, value),
        );
      },
    },
  });

  await supabase.auth.getClaims();

  return response;
}

/**
 * This tells Next.js when to run the function above: for every address except
 * the files that make up the site, such as scripts, images and the site icon.
 * Those are the same for everyone, so checking the session for each of them
 * would only slow the page down.
 */
export const config = {
  matcher: "/((?!_next/static|_next/image|favicon.ico).*)",
};
