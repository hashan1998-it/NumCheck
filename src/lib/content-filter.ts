import { findPhoneNumbersInText } from "libphonenumber-js/max";

/**
 * This is the reason a report description was blocked. It is `nic` when
 * the text contains a Sri Lankan NIC number, `email` when it contains an
 * email address, and `phone` when it contains a phone number. The report
 * form uses the reason to tell the user exactly what to remove, with a
 * message for each reason taken from `messages/en.json`.
 */
export type DescriptionProblem = "nic" | "email" | "phone";

/**
 * This is what `checkDescription` returns: `{ ok: true }` when the
 * description can be published, or `{ ok: false, reason }` when it cannot.
 * The `reason` only exists when `ok` is `false`, so the report form has to
 * check `ok` first and cannot save a blocked description by mistake.
 */
export type DescriptionCheck =
  { ok: true } | { ok: false; reason: DescriptionProblem };

/**
 * This finds an old NIC number: exactly 9 digits followed by V or X, in
 * upper or lower case. It does not use `\b`, because `\b` finds no edge
 * between letters and digits, so it would miss `NIC912345678V`. Instead it
 * only checks that there is no digit just before and no letter or digit
 * just after, so 10 digits with a V, or `912345678VX`, are not matched.
 */
const OLD_NIC = /(?<!\d)\d{9}[vx](?![a-z\d])/i;

/**
 * This finds a new NIC number: exactly 12 digits with no digit just before
 * or just after. The edge check stops it from matching 12 digits inside a
 * longer number, so a 13-digit reference number is not blocked as a NIC.
 */
const NEW_NIC = /(?<!\d)\d{12}(?!\d)/;

/**
 * This finds an email address: some characters without spaces, an `@`,
 * more characters without spaces, a dot and an ending. It is simpler than
 * the full email standard on purpose, because the goal is only to notice an
 * address in a description, not to check that the address works.
 */
const EMAIL = /[^\s@]+@[^\s@]+\.[^\s@]+/;

/**
 * This checks a report description before it is saved and shown publicly
 * on the number page. It blocks NIC numbers because they identify a real
 * person, email addresses because they expose someone to spam, and phone
 * numbers because a number written here would be accused without its own
 * page, reports or dispute. It checks the NIC first, then the email, then
 * the phone number, so a NIC is never reported as a phone number. Phone
 * numbers are found with libphonenumber-js, which only finds real numbers,
 * so prices, dates and short numbers such as an OTP are not blocked.
 */
export function checkDescription(text: string): DescriptionCheck {
  if (OLD_NIC.test(text) || NEW_NIC.test(text)) {
    return { ok: false, reason: "nic" };
  }

  if (EMAIL.test(text)) {
    return { ok: false, reason: "email" };
  }

  if (findPhoneNumbersInText(text, "LK").length > 0) {
    return { ok: false, reason: "phone" };
  }

  return { ok: true };
}
