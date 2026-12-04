import { describe, expect, it } from "vitest";

import { toLoginPath, toReturnPath } from "@/lib/return-path";

/**
 * These tests check that people go back to the page they came from after they
 * sign in, and that a link can never use this to send them to another website.
 * The last unsafe examples look like paths on this site, but browsers read them
 * as the address of another one.
 */
describe("toReturnPath", () => {
  it.each(["/", "/number/94771234567", "/dispute?number=94771234567"])(
    "keeps %j",
    (path) => {
      expect(toReturnPath(path)).toBe(path);
    },
  );

  it.each([undefined, null, "", ["/account", "/admin"]])(
    "returns the home page for %j",
    (value) => {
      expect(toReturnPath(value)).toBe("/");
    },
  );

  it.each([
    "https://evil.example",
    "javascript:alert(1)",
    "evil.example",
    "//evil.example",
    "/\\evil.example",
    "/\t/evil.example",
    "/..//evil.example",
    "//[",
  ])("returns the home page for the unsafe address %j", (value) => {
    expect(toReturnPath(value)).toBe("/");
  });
});

/**
 * These tests check that the login page receives the return address in one
 * piece, even when the address has a question mark of its own, and that it
 * learns why an earlier try failed.
 */
describe("toLoginPath", () => {
  it("passes the whole return address along", () => {
    const url = new URL(toLoginPath("/dispute?number=1&x=2"), "http://a.test");

    expect(url.pathname).toBe("/login");
    expect([...url.searchParams]).toEqual([["next", "/dispute?number=1&x=2"]]);
  });

  it("adds the reason an earlier try failed", () => {
    expect(toLoginPath("/", "unfinished")).toBe(
      "/login?next=%2F&error=unfinished",
    );
  });
});
