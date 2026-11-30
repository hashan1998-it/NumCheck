import { describe, expect, it } from "vitest";

import { checkDescription } from "@/lib/content-filter";

/**
 * These tests check that a report description is blocked when it contains
 * a NIC number, an email address or a phone number, and allowed when it
 * only contains normal text. Descriptions are shown publicly on the number
 * page, so letting personal data through would publish it for anyone.
 */
describe("checkDescription", () => {
  /**
   * An old NIC is exactly 9 digits followed by V or X, in either case. These
   * tests check that it is found on its own, inside a sentence and with no
   * space before it, and that 8 or 10 digits or an extra letter after the V
   * are not treated as a NIC, because those are not the real format.
   */
  describe("old NIC", () => {
    it.each([
      "912345678V",
      "912345678v",
      "912345678X",
      "912345678x",
      "He said his NIC is 912345678V, then hung up",
      "NIC912345678V",
      "(912345678V)",
    ])("blocks %j", (text) => {
      expect(checkDescription(text)).toEqual({ ok: false, reason: "nic" });
    });

    it.each(["1912345678V", "12345678V", "912345678VX"])(
      "does not treat %j as an old NIC",
      (text) => {
        expect(checkDescription(text)).not.toEqual({
          ok: false,
          reason: "nic",
        });
      },
    );
  });

  /**
   * A new NIC is exactly 12 digits. These tests check that it is found on
   * its own and inside a sentence, and that 11 or 13 digits are not treated
   * as a NIC, so other long numbers in a description are not blocked as one.
   */
  describe("new NIC", () => {
    it.each(["200012345678", "My NIC 200012345678 was asked for"])(
      "blocks %j",
      (text) => {
        expect(checkDescription(text)).toEqual({ ok: false, reason: "nic" });
      },
    );

    it.each(["2000123456789", "20001234567"])(
      "does not treat %j as a new NIC",
      (text) => {
        expect(checkDescription(text)).not.toEqual({
          ok: false,
          reason: "nic",
        });
      },
    );
  });

  /**
   * These tests check that an email address is found on its own, inside a
   * sentence, with a dot in the name and in capital letters, because people
   * write addresses in all of these ways.
   */
  describe("email", () => {
    it.each([
      "kamal@gmail.com",
      "Email me at kamal.perera@example.lk if he called you too",
      "Contact: KAMAL@GMAIL.COM.",
    ])("blocks %j", (text) => {
      expect(checkDescription(text)).toEqual({ ok: false, reason: "email" });
    });
  });

  /**
   * These tests check that a phone number is found inside a sentence in
   * every common format: with spaces, with dashes, with +94, without the +,
   * a landline and a number from another country. A number in a description
   * would be accused on this page without its own reports or a way to
   * dispute it.
   */
  describe("phone number", () => {
    it.each([
      "He also called from 0771234567",
      "call 077 123 4567 now",
      "call 077-123-4567 now",
      "WhatsApp +94771234567!",
      "It was 94771234567 again",
      "The office line 0112345678 is fake",
      "Then a UK number, +44 7911 123456",
    ])("blocks %j", (text) => {
      expect(checkDescription(text)).toEqual({ ok: false, reason: "phone" });
    });
  });

  /**
   * These tests check that normal descriptions are allowed, including
   * prices, dates, times and short numbers such as an OTP. Blocking these
   * would stop people from describing what actually happened to them.
   */
  describe("normal text", () => {
    it.each([
      "They asked me to pay Rs. 5000 for a prize I never entered",
      "Rs 25,000 was taken from my account",
      "This happened on 2026-05-12 and again on 12/05/2026",
      "He called 3 times at 10.30am",
      "They asked for the OTP 123456 that I received",
      "Fake bank officer asking for card details",
    ])("allows %j", (text) => {
      expect(checkDescription(text)).toEqual({ ok: true });
    });
  });

  /**
   * These two tests check the order of the checks when a description has
   * more than one problem. The NIC is reported first, then the email, then
   * the phone number, so the message tells the user the most specific
   * problem and does not call part of a NIC a phone number.
   */
  it("reports the NIC first when the text also has a phone number", () => {
    expect(checkDescription("NIC 912345678V and number 0771234567")).toEqual({
      ok: false,
      reason: "nic",
    });
  });

  it("reports the email before a phone number", () => {
    expect(checkDescription("kamal@gmail.com or 0771234567")).toEqual({
      ok: false,
      reason: "email",
    });
  });
});
