import { redirect } from "next/navigation";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { searchNumber } from "@/actions/search";

vi.mock("next/navigation", () => ({
  redirect: vi.fn((path: string) => {
    throw new Error(`redirect:${path}`);
  }),
}));

/**
 * This submits the search form with the given text, the way the browser does
 * when someone presses Check. Every test sends the text through here, so each
 * one only has to say what was typed and what should happen.
 */
function search(text: string) {
  const formData = new FormData();
  formData.set("number", text);

  return searchNumber({ error: null, value: "" }, formData);
}

/**
 * These tests check that a valid number leads to its number page however it
 * was typed, and that a wrong one stays on the search page with its reason and
 * the typed text. The real redirect stops the action by throwing an error, so
 * the fake one used here throws too.
 */
describe("searchNumber", () => {
  beforeEach(() => {
    vi.mocked(redirect).mockClear();
  });

  it.each(["0771234567", "077 123 4567", "+94771234567"])(
    "redirects %j to its number page",
    async (text) => {
      await expect(search(text)).rejects.toThrow(
        "redirect:/number/94771234567",
      );
    },
  );

  it.each([
    ["", "empty"],
    ["hello", "not_a_number"],
    ["077", "too_short"],
    ["07712345678", "too_long"],
    ["0991234567", "invalid"],
  ])("returns %j with the error %s", async (text, error) => {
    await expect(search(text)).resolves.toEqual({ error, value: text });
    expect(redirect).not.toHaveBeenCalled();
  });

  it("treats a form without a number as empty", async () => {
    await expect(
      searchNumber({ error: null, value: "" }, new FormData()),
    ).resolves.toEqual({ error: "empty", value: "" });
  });
});
