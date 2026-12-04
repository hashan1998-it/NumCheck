import { describe, expect, it } from "vitest";

import { getPageAccess } from "@/lib/page-access";

/**
 * These tests check who may open each page. They include addresses that only
 * look like a protected one, because a rule that covers too much would lock
 * people out of pages that are meant for everyone.
 */
describe("getPageAccess", () => {
  it.each([
    "/",
    "/login",
    "/number/94771234567",
    "/number/report",
    "/accounts",
    "/administrator",
  ])("lets everyone open %s", (path) => {
    expect(getPageAccess(path)).toBe("everyone");
  });

  it.each(["/account", "/account/delete", "/number/94771234567/report"])(
    "asks people to sign in for %s",
    (path) => {
      expect(getPageAccess(path)).toBe("signed-in");
    },
  );

  it.each(["/admin", "/admin/users", "/admin/disputes/1"])(
    "keeps %s for admins",
    (path) => {
      expect(getPageAccess(path)).toBe("admin");
    },
  );
});
