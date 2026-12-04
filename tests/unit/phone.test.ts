import { describe, expect, it } from "vitest";

import {
  formatInternational,
  formatLocal,
  fromDigits,
  normalizePhone,
  toDigits,
} from "@/lib/phone";

/**
 * These tests check that every common way of typing a Sri Lankan number gives
 * the same E.164 form, that landlines and numbers from other countries work,
 * and that each kind of wrong input gets its own reason. If two ways of typing
 * one number gave different results, its reports would be split across two
 * number pages.
 */
describe("normalizePhone", () => {
  it.each([
    "0771234567",
    "077 123 4567",
    "077-123-4567",
    "(077) 123-4567",
    "+94771234567",
    "+94 77 123 4567",
    "94771234567",
    "0094771234567",
    "  0771234567  ",
  ])("normalizes %j to +94771234567", (input) => {
    expect(normalizePhone(input)).toEqual({ ok: true, e164: "+94771234567" });
  });

  it("normalizes a Sri Lankan landline", () => {
    expect(normalizePhone("0112345678")).toEqual({
      ok: true,
      e164: "+94112345678",
    });
  });

  it("normalizes an international number entered with +", () => {
    expect(normalizePhone("+44 7911 123456")).toEqual({
      ok: true,
      e164: "+447911123456",
    });
  });

  it.each(["", "   "])("rejects %j as empty", (input) => {
    expect(normalizePhone(input)).toEqual({ ok: false, error: "empty" });
  });

  it.each(["abc", "077abc", "0771234567abc", "077 123 4567 ext 5", "+"])(
    "rejects %j as not a number",
    (input) => {
      expect(normalizePhone(input)).toEqual({
        ok: false,
        error: "not_a_number",
      });
    },
  );

  it.each(["077", "07712", "+94"])("rejects %j as too short", (input) => {
    expect(normalizePhone(input)).toEqual({ ok: false, error: "too_short" });
  });

  it.each(["07712345678", "0771234567890"])(
    "rejects %j as too long",
    (input) => {
      expect(normalizePhone(input)).toEqual({ ok: false, error: "too_long" });
    },
  );

  it.each(["0001234567", "0991234567", "+999123456"])(
    "rejects %j as invalid",
    (input) => {
      expect(normalizePhone(input)).toEqual({ ok: false, error: "invalid" });
    },
  );
});

/**
 * This test checks that the `+` is removed for the number page URL, because the
 * URL must contain only digits.
 */
describe("toDigits", () => {
  it("drops the leading +", () => {
    expect(toDigits("+94771234567")).toBe("94771234567");
  });
});

/**
 * These tests check that Sri Lankan mobile and landline numbers are shown in
 * the local form people read, and that a number from another country is shown
 * in the international form so it does not look like a Sri Lankan number.
 */
describe("formatLocal", () => {
  it("formats a Sri Lankan mobile number in the national form", () => {
    expect(formatLocal("+94771234567")).toBe("077 123 4567");
  });

  it("formats a Sri Lankan landline in the national form", () => {
    expect(formatLocal("+94112345678")).toBe("0112 345 678");
  });

  it("formats a number from another country in the international form", () => {
    expect(formatLocal("+447911123456")).toBe("+44 7911 123456");
  });
});

/**
 * These tests check the form with the country code, which the number page shows
 * and search engines read. They also check that text which is not a number
 * comes back unchanged instead of breaking the page.
 */
describe("formatInternational", () => {
  it("formats a Sri Lankan number with its country code", () => {
    expect(formatInternational("+94771234567")).toBe("+94 77 123 4567");
  });

  it("returns text that is not a number unchanged", () => {
    expect(formatInternational("hello")).toBe("hello");
  });
});

/**
 * These tests check that a number page opens only for the one address that
 * belongs to its number. If other ways of writing the number worked too, search
 * engines would see the same page at several addresses.
 */
describe("fromDigits", () => {
  it.each([
    ["94771234567", "+94771234567"],
    ["447911123456", "+447911123456"],
  ])("reads %j as %s", (digits, e164) => {
    expect(fromDigits(digits)).toBe(e164);
  });

  it.each(["0771234567", "+94771234567", "94 771234567", "9477", "hello", ""])(
    "rejects %j",
    (digits) => {
      expect(fromDigits(digits)).toBeNull();
    },
  );
});
