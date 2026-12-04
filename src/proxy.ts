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
 * server in between could hand one visitor's session to somebody else. Whether
 * someone is an admin is only asked for admin pages, because the database has
 * to answer it and other pages should not wait for that.
 */
export async function proxy(request: NextRequest): Promise<NextResponse> {
  if (!isSupabaseConfigured()) {
    return respond(request, { isSignedIn: false, isAdmin: false });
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
  const isSignedIn = data !== null;
  const isAdmin =
    isSignedIn &&
    getPageAccess(request.nextUrl.pathname) === "admin" &&
    (await supabase.rpc("is_admin")).data === true;
  const response = respond(request, { isSignedIn, isAdmin });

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
 * This decides what happens to a request: the page loads, a signed-out visitor
 * goes to the login page first and comes back afterwards, or an admin page is
 * not found for someone who is not an admin. It has to happen here, because a
 * page starts to send its answer before it knows who is visiting, and then it
 * is too late for a real redirect or a real 404. Nothing exists at the address
 * `/404`, so it gives the same page as any other wrong address. A form sent
 * from a page that needs an account always goes through, because redirecting it
 * would lose what the visitor typed, so the code that handles the form has to
 * check the session itself.
 */
function respond(
  request: NextRequest,
  { isSignedIn, isAdmin }: { isSignedIn: boolean; isAdmin: boolean },
): NextResponse {
  const { pathname, search } = request.nextUrl;
  const access = getPageAccess(pathname);

  if (access === "admin" && !isAdmin) {
    return NextResponse.rewrite(new URL("/404", request.url), { status: 404 });
  }

  if (access === "signed-in" && !isSignedIn && request.method !== "POST") {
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
