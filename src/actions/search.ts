"use server";

import { redirect } from "next/navigation";

import { normalizePhone, toDigits, type PhoneError } from "@/lib/phone";

/**
 * This is what the search box knows after a search that did not lead to a
 * number page: the reason the input was rejected, and the text the visitor
 * typed. The text is included because React empties a form once its action has
 * finished, and without it the visitor would have to type the whole number
 * again to fix one digit.
 */
export type SearchState = {
  readonly error: PhoneError | null;
  readonly value: string;
};

/**
 * This runs when someone submits the search box. A valid number leads to its
 * number page, whether or not anyone has reported it, and anything else is sent
 * back with the reason. It runs on the server because checking a number needs
 * a large list of the number ranges of every country, which visitors would
 * otherwise have to download before they could search.
 */
export async function searchNumber(
  _previous: SearchState,
  formData: FormData,
): Promise<SearchState> {
  const input = formData.get("number");
  const value = typeof input === "string" ? input : "";
  const result = normalizePhone(value);

  if (!result.ok) {
    return { error: result.error, value };
  }

  redirect(`/number/${toDigits(result.e164)}`);
}
