import { createServerClient, type CookieMethodsServer } from "@supabase/ssr";
import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { proxy } from "@/proxy";

vi.mock("@supabase/ssr", () => ({ createServerClient: vi.fn() }));

/**
 * These tests check that a renewed login session reaches both the page that is
 * about to load and the browser. If the page missed it, it would renew the
 * session a second time, and if the browser missed it, the visitor would be
 * signed out on their next visit.
 */
describe("proxy", () => {
  const request = () =>
    new NextRequest("https://numcheck.test/", {
      headers: { cookie: "session=old" },
    });

  beforeEach(() => {
    vi.mocked(createServerClient).mockReset();
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://supabase.test");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "key");
  });

  it("passes a renewed session to the page and to the browser", async () => {
    vi.mocked(createServerClient).mockImplementation(((
      _url: string,
      _key: string,
      { cookies }: { cookies: CookieMethodsServer },
    ) => ({
      auth: {
        getClaims: async () =>
          cookies.setAll?.([{ name: "session", value: "new", options: {} }], {
            "Cache-Control": "no-store",
          }),
      },
    })) as never);

    const response = await proxy(request());

    expect(response.headers.get("x-middleware-request-cookie")).toBe(
      "session=new",
    );
    expect(response.cookies.get("session")?.value).toBe("new");
    expect(response.headers.get("cache-control")).toBe("no-store");
  });

  it("lets every page load without a database", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");

    const response = await proxy(request());

    expect(response.headers.get("x-middleware-next")).toBe("1");
    expect(createServerClient).not.toHaveBeenCalled();
  });
});
