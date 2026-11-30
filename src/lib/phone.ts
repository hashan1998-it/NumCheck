import {
  parsePhoneNumberFromString,
  validatePhoneNumberLength,
} from "libphonenumber-js/max";

/**
 * The reason a number was rejected, with an input that causes each one:
 * - `empty`: `""` or only spaces
 * - `not_a_number`: `abc`, `0771234567abc`
 * - `too_short`: `077`, `+94`
 * - `too_long`: `07712345678`
 * - `invalid`: right length but no such number, `0991234567`, `+999123456`
 */
export type PhoneError =
  "empty" | "not_a_number" | "too_short" | "too_long" | "invalid";

/**
 * `{ ok: true, e164 }` or `{ ok: false, error }`. TypeScript does not let
 * code read `e164` before checking `ok`, so a caller cannot redirect to
 * a number page with an invalid number by mistake.
 */
export type NormalizeResult =
  { ok: true; e164: string } | { ok: false; error: PhoneError };

/**
 * Most people in Sri Lanka type `077…` without `+94`. With `LK` as the
 * default country, the library reads such input as a Sri Lankan number,
 * and `formatLocal` shows Sri Lankan numbers in the local form.
 */
const DEFAULT_COUNTRY = "LK";

/**
 * Rejects input with letters or symbols, such as `0771234567abc` or
 * `077 123 4567 ext 5`. The library alone would pull a number out of that
 * text and call it valid, and a report could then be filed against a
 * number the user never typed on its own.
 */
const ALLOWED_CHARACTERS = /^\+?[\d\s().-]+$/;

/**
 * `ALLOWED_CHARACTERS` passes `+`, `---` or `( )`, which hold no digit.
 * This rejects them as `not_a_number` instead of sending them to the library.
 */
const DIGIT = /\d/;

/**
 * Turns `0771234567`, `077 123 4567`, `+94771234567` and `94771234567` into
 * the same text, `+94771234567` (E.164). The `phone_numbers` table keeps
 * one row per E.164 number, so without this the reports for one number
 * would be split across one row per way of typing it.
 */
export function normalizePhone(input: string): NormalizeResult {
  const text = input.trim();

  if (text === "") {
    return { ok: false, error: "empty" };
  }

  if (!ALLOWED_CHARACTERS.test(text) || !DIGIT.test(text)) {
    return { ok: false, error: "not_a_number" };
  }

  const lengthError = validatePhoneNumberLength(text, DEFAULT_COUNTRY);

  if (lengthError === "TOO_SHORT") {
    return { ok: false, error: "too_short" };
  }

  if (lengthError === "TOO_LONG") {
    return { ok: false, error: "too_long" };
  }

  const phone = parsePhoneNumberFromString(text, DEFAULT_COUNTRY);

  if (lengthError !== undefined || !phone?.isValid()) {
    return { ok: false, error: "invalid" };
  }

  return { ok: true, e164: phone.number };
}

/**
 * `+94771234567` → `94771234567` for the number page URL
 * (`/number/94771234567`). A `+` in a URL query string is read as a space,
 * so a URL with only digits never needs encoding and cannot lose the `+`.
 */
export function toDigits(e164: string): string {
  return e164.replace(/^\+/, "");
}

/**
 * Shows a stored E.164 number the way people read it. Sri Lankan numbers
 * get the local form (`077 123 4567`). Other countries get the
 * international form (`+44 7911 123456`), because their local form
 * (`07911 123456`) would look like a Sri Lankan number on this site.
 */
export function formatLocal(e164: string): string {
  const phone = parsePhoneNumberFromString(e164);

  if (phone === undefined) {
    return e164;
  }

  return phone.country === DEFAULT_COUNTRY
    ? phone.formatNational()
    : phone.formatInternational();
}
