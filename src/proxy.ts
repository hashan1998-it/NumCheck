import { createServerClient, type SetAllCookies } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

import { getPageAccess } from "@/lib/page-access";
import { toLoginPath } from "@/lib/return-path";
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
  if (!isSupabaseConfigured()) {
    return respond(request, false);
  }

  const { url, publishableKey } = getSupabaseEnv();
  const renewals: Parameters<SetAllCookies>[] = [];
  const supabase = createServerClient(url, publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookies, headers) {
        cookies.forEach(({ name, value }) => request.cookies.set(name, value));
        renewals.push([cookies, headers]);
      },
    },
  });

  const { data } = await supabase.auth.getClaims();
  const response = respond(request, data !== null);

  for (const [cookies, headers] of renewals) {
    cookies.forEach(({ name, value, options }) =>
      response.cookies.set(name, value, options),
    );
    Object.entries(headers).forEach(([name, value]) =>
      response.headers.set(name, value),
    );
  }

  return response;
}

/**
 * This decides what happens to a request: the page loads, or a signed-out
 * visitor goes to the login page first and comes back afterwards. It has to
 * happen here, because a page starts to send its answer before it knows who is
 * visiting, and then it is too late for a real redirect. A submitted form
 * always goes through, because redirecting it would lose what the visitor
 * typed, so the code that handles the form has to check the session itself.
 */
function respond(request: NextRequest, isSignedIn: boolean): NextResponse {
  const { pathname, search } = request.nextUrl;
  const needsLogin = getPageAccess(pathname) === "signed-in" && !isSignedIn;

  if (needsLogin && request.method !== "POST") {
    const loginPath = toLoginPath(pathname + search);

    return NextResponse.redirect(new URL(loginPath, request.url));
  }

  return NextResponse.next({ request });
}

/**
 * This tells Next.js when to run the proxy: for every address except the files
 * that make up the site, such as scripts, images and the site icon. Those are
 * the same for everyone, so checking the session for each of them would only
 * slow the page down.
 */
export const config = {
  matcher: "/((?!_next/static|_next/image|favicon.ico).*)",
};
