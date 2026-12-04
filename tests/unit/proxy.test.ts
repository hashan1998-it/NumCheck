import { createServerClient, type CookieMethodsServer } from "@supabase/ssr";
import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { proxy } from "@/proxy";

vi.mock("@supabase/ssr", () => ({ createServerClient: vi.fn() }));

/**
 * This is the database as the proxy sees it in these tests. The visitor can be
 * signed in or not and can be an admin or not. It always renews the session, so
 * every test can check what happens to the new cookies.
 */
function mockSupabase({
  isSignedIn,
  isAdmin = false,
}: {
  isSignedIn: boolean;
  isAdmin?: boolean | null;
}) {
  const rpc = vi.fn(async () => ({ data: isAdmin }));

  vi.mocked(createServerClient).mockImplementation(((
    _url: string,
    _key: string,
    { cookies }: { cookies: CookieMethodsServer },
  ) => ({
    auth: {
      getClaims: async () => {
        await cookies.setAll?.(
          [{ name: "session", value: "new", options: {} }],
          { "Cache-Control": "no-store" },
        );
        return { data: isSignedIn ? { claims: {} } : null, error: null };
      },
    },
    rpc,
  })) as never);

  return rpc;
}

/**
 * This makes a request for a page, with the cookie of an old login session.
 */
function request(path: string, method = "GET") {
  return new NextRequest(`https://numcheck.test${path}`, {
    method,
    headers: { cookie: "session=old" },
  });
}

beforeEach(() => {
  vi.mocked(createServerClient).mockReset();
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://supabase.test");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "key");
});

/**
 * These tests check that a renewed login session reaches both the page that is
 * about to load and the browser. If the page missed it, it would renew the
 * session a second time, and if the browser missed it, the visitor would be
 * signed out on their next visit.
 */
describe("session renewal", () => {
  it("passes a renewed session to the page and to the browser", async () => {
    mockSupabase({ isSignedIn: true });

    const response = await proxy(request("/"));

    expect(response.headers.get("x-middleware-request-cookie")).toBe(
      "session=new",
    );
    expect(response.cookies.get("session")?.value).toBe("new");
    expect(response.headers.get("cache-control")).toBe("no-store");
  });

  it("lets public pages load without a database", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");

    const response = await proxy(request("/"));

    expect(response.headers.get("x-middleware-next")).toBe("1");
    expect(createServerClient).not.toHaveBeenCalled();
  });
});

/**
 * These tests check that pages for signed-in users send everyone else to the
 * login page, together with the page they wanted, and that a form is never sent
 * there instead of to the code that handles it.
 */
describe("pages that need an account", () => {
  const path = "/number/94771234567/report?from=search";
  const loginUrl =
    "https://numcheck.test/login?next=%2Fnumber%2F94771234567%2Freport%3Ffrom%3Dsearch";

  it("sends signed-out visitors to the login page", async () => {
    mockSupabase({ isSignedIn: false });

    const response = await proxy(request(path));

    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe(loginUrl);
    expect(response.cookies.get("session")?.value).toBe("new");
    expect(response.headers.get("cache-control")).toBe("no-store");
  });

  it("treats everyone as signed out without a database", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");

    const response = await proxy(request(path));

    expect(response.headers.get("location")).toBe(loginUrl);
  });

  it("lets signed-in users through", async () => {
    mockSupabase({ isSignedIn: true });

    const response = await proxy(request(path));

    expect(response.headers.get("x-middleware-next")).toBe("1");
  });

  it("lets a submitted form through", async () => {
    mockSupabase({ isSignedIn: false });

    const response = await proxy(request(path, "POST"));

    expect(response.headers.get("x-middleware-next")).toBe("1");
  });
});

/**
 * These tests check that only admins can open admin pages, and that everyone
 * else gets the same answer as for a page that does not exist. If the database
 * does not say that someone is an admin, they are not let in.
 */
describe("admin pages", () => {
  it.each([
    ["signed-out visitors", { isSignedIn: false }],
    ["signed-in users", { isSignedIn: true }],
    ["anyone the database cannot check", { isSignedIn: true, isAdmin: null }],
  ])("are not found for %s", async (_who, visitor) => {
    mockSupabase(visitor);

    for (const method of ["GET", "POST"]) {
      const response = await proxy(request("/admin/users", method));

      expect(response.status).toBe(404);
      expect(response.headers.get("x-middleware-next")).toBeNull();
      expect(response.cookies.get("session")?.value).toBe("new");
    }
  });

  it("are not found without a database", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");

    const response = await proxy(request("/admin"));

    expect(response.status).toBe(404);
  });

  it("load for admins", async () => {
    const rpc = mockSupabase({ isSignedIn: true, isAdmin: true });

    const response = await proxy(request("/admin/users"));

    expect(response.headers.get("x-middleware-next")).toBe("1");
    expect(rpc).toHaveBeenCalledWith("is_admin");
  });

  it("are the only pages that ask the database for the role", async () => {
    const rpc = mockSupabase({ isSignedIn: true });

    await proxy(request("/account"));

    expect(rpc).not.toHaveBeenCalled();
  });
});
