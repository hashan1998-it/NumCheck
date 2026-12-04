import {
  parsePhoneNumberFromString,
  validatePhoneNumberLength,
} from "libphonenumber-js/max";

/**
 * This is the reason `normalizePhone` rejected what the user typed. It is
 * `empty` when nothing was typed, and `not_a_number` when the text has letters
 * or symbols, such as `abc` or `0771234567abc`. It is `too_short` for input
 * like `077`, `too_long` for input like `07712345678`, and `invalid` when the
 * length is right but no such number exists, such as `0991234567` or
 * `+999123456`. The search page uses the reason to tell the user what is wrong
 * with their input.
 */
export type PhoneError =
  "empty" | "not_a_number" | "too_short" | "too_long" | "invalid";

/**
 * This is what `normalizePhone` returns: `{ ok: true, e164 }` when the input is
 * a real number, or `{ ok: false, error }` when it is not. The `e164` field
 * only exists when `ok` is `true`, so TypeScript stops code from reading the
 * number before checking `ok`. This means the search page cannot send the user
 * to a number page for an invalid number by mistake.
 */
export type NormalizeResult =
  { ok: true; e164: string } | { ok: false; error: PhoneError };

/**
 * This is the country used when the user types a number without a country code.
 * Most people in Sri Lanka type `0771234567` instead of `+94771234567`, so a
 * number without a country code is read as a Sri Lankan number. `formatLocal`
 * also uses it to decide which numbers to show in the local form.
 */
const DEFAULT_COUNTRY = "LK";

/**
 * This lists the only characters a typed number may contain: an optional `+` at
 * the start, then digits, spaces, brackets, dots and dashes. The whole input
 * has to match, not just a part of it. Without this check the library would
 * pull a number out of text such as `0771234567abc` or `077 123 4567 ext 5` and
 * accept it, and a report could then be filed against a number the user never
 * typed on its own.
 */
const ALLOWED_CHARACTERS = /^\+?[\d\s().-]+$/;

/**
 * This checks that the input has at least one digit. `ALLOWED_CHARACTERS` on
 * its own accepts input such as `+`, `---` or `( )`, which contains no number
 * at all, so this check makes sure those are rejected as `not_a_number`.
 */
const DIGIT = /\d/;

/**
 * This turns any common way of typing a number into one standard form called
 * E.164. For example, `0771234567`, `077 123 4567`, `+94771234567` and
 * `94771234567` all become `+94771234567`. The database keeps one row per
 * number in this form, so without this step the reports for one number would be
 * split across a separate row for each way of typing it. It checks for empty
 * input first, then wrong characters, then the length, and then whether the
 * number exists, so each wrong input gets the most specific reason.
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
 * This removes the `+` from a number in E.164 form, so `+94771234567` becomes
 * `94771234567`. The number page URL uses this form, such as
 * `/number/94771234567`, because a `+` in a URL query string is read as a
 * space, and a URL with only digits never needs special encoding.
 */
export function toDigits(e164: string): string {
  return e164.replace(/^\+/, "");
}

/**
 * This turns the digits from a number page's URL back into the stored number, so
 * `94771234567` becomes `+94771234567`. It returns `null` for anything that is
 * not exactly what `toDigits` writes, such as `0771234567`, so every number has
 * only one address and search engines do not list the same page twice.
 */
export function fromDigits(digits: string): string | null {
  const result = normalizePhone(`+${digits}`);

  return result.ok && toDigits(result.e164) === digits ? result.e164 : null;
}

/**
 * This shows a stored number the way people normally read it. A Sri Lankan
 * number is shown in the local form, such as `077 123 4567`. A number from
 * another country is shown in the international form, such as `+44 7911
 * 123456`, because its local form (`07911 123456`) would look like a Sri Lankan
 * number on this site. If the number cannot be read, it is shown unchanged so
 * the page never breaks.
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

/**
 * This shows a stored number with its country code, such as `+94 77 123 4567`.
 * The number page has this form in its title for search engines, because some
 * people search for a number the way it appears on their phone during a call.
 * If the number cannot be read, it is shown unchanged so the page never breaks.
 */
export function formatInternational(e164: string): string {
  return parsePhoneNumberFromString(e164)?.formatInternational() ?? e164;
}
