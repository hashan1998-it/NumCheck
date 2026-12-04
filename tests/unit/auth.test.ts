import { redirect } from "next/navigation";
import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { signInWithGoogle } from "@/actions/auth";
import { GET } from "@/app/auth/callback/route";

/**
 * These are the two Supabase functions that sign someone in. They are replaced
 * with fakes, so the tests can decide what Supabase answers and never contact
 * the real one.
 */
const auth = vi.hoisted(() => ({
  signInWithOAuth: vi.fn(),
  exchangeCodeForSession: vi.fn(),
}));

vi.mock("@/lib/supabase/server", () => ({ createClient: () => ({ auth }) }));

vi.mock("next/headers", () => ({
  headers: () => new Headers({ origin: "https://numcheck.test" }),
}));

vi.mock("next/navigation", () => ({
  redirect: vi.fn((path: string) => {
    throw new Error(`redirect:${path}`);
  }),
}));

beforeEach(() => {
  vi.mocked(redirect).mockClear();
  auth.signInWithOAuth.mockReset();
  auth.exchangeCodeForSession.mockReset();
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://supabase.test");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "key");
});

/**
 * These tests check that the button on the login page leads to Google and takes
 * the return address along, and that a preview, which has no database, sends
 * people back to the login page with a reason instead of failing.
 */
describe("signInWithGoogle", () => {
  const formData = new FormData();
  formData.set("next", "/number/94771234567");

  it("sends the visitor to Google with the return address", async () => {
    auth.signInWithOAuth.mockResolvedValue({
      data: { url: "https://google.test" },
    });

    await expect(signInWithGoogle(formData)).rejects.toThrow(
      "redirect:https://google.test",
    );
    expect(auth.signInWithOAuth).toHaveBeenCalledWith({
      provider: "google",
      options: {
        redirectTo:
          "https://numcheck.test/auth/callback?next=%2Fnumber%2F94771234567",
      },
    });
  });

  it("says that sign-in is unavailable without a database", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");

    await expect(signInWithGoogle(formData)).rejects.toThrow(
      "redirect:/login?next=%2Fnumber%2F94771234567&error=unavailable",
    );
  });
});

/**
 * These tests check where people go when they come back from Google: to the
 * page they came from if the sign-in worked, and to the login page if it did
 * not. Anyone can write such a link, so the return address is checked here too.
 */
describe("the sign-in callback", () => {
  it.each([
    ["/number/94771234567", "/number/94771234567"],
    ["//evil.example", "/"],
  ])("goes from the return address %j to %j", async (next, expected) => {
    auth.exchangeCodeForSession.mockResolvedValue({ error: null });

    await expect(comeBack({ code: "abc", next })).rejects.toThrow(
      new Error(`redirect:${expected}`),
    );
    expect(auth.exchangeCodeForSession).toHaveBeenCalledWith("abc");
  });

  it("returns to the login page when the visitor cancelled", async () => {
    await expect(
      comeBack({ error: "access_denied", next: "/account" }),
    ).rejects.toThrow("redirect:/login?next=%2Faccount&error=unfinished");
    expect(auth.exchangeCodeForSession).not.toHaveBeenCalled();
  });

  it("returns to the login page when the code is not accepted", async () => {
    auth.exchangeCodeForSession.mockResolvedValue({ error: new Error("used") });

    await expect(comeBack({ code: "abc", next: "/account" })).rejects.toThrow(
      "redirect:/login?next=%2Faccount&error=unfinished",
    );
  });
});

/**
 * This opens the callback address with the given values in it, the way the
 * browser does when Supabase sends someone back to the site.
 */
function comeBack(params: Record<string, string>) {
  const query = new URLSearchParams(params);

  return GET(new NextRequest(`https://numcheck.test/auth/callback?${query}`));
}
