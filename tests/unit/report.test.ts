import { describe, expect, it } from "vitest";

import { findTopCategory, summarizeReports } from "@/lib/report";
import type { ReportCategory } from "@/lib/risk";

/**
 * This makes a list of reports from their categories alone, because the
 * category is the only part of a report that the summary looks at.
 */
function reports(...categories: ReportCategory[]) {
  return categories.map((category) => ({ category }));
}

/**
 * These tests check the counts that the number page shows: how many people
 * reported a problem, how many said the number is safe, and how many chose each
 * category. A wrong count here would put a false claim about someone's number
 * on a public page.
 */
describe("summarizeReports", () => {
  it("counts spam as a problem and safe on its own", () => {
    expect(summarizeReports(reports("scam", "spam", "safe"))).toMatchObject({
      problems: 2,
      safe: 1,
    });
  });

  it("lists the category with the most reports first", () => {
    expect(
      summarizeReports(reports("spam", "scam", "scam", "safe", "scam", "safe"))
        .categories,
    ).toEqual([
      { category: "scam", count: 3 },
      { category: "safe", count: 2 },
      { category: "spam", count: 1 },
    ]);
  });

  it("lists a problem before safe when both have the same count", () => {
    expect(summarizeReports(reports("safe", "lottery")).categories).toEqual([
      { category: "lottery", count: 1 },
      { category: "safe", count: 1 },
    ]);
  });

  it("returns no categories when there are no reports", () => {
    expect(summarizeReports([])).toEqual({
      problems: 0,
      safe: 0,
      categories: [],
    });
  });
});

/**
 * These tests check which category the banner names next to the risk level. The
 * two must agree: "High risk" above "3 said Safe" would leave visitors unsure
 * whether to pick up.
 */
describe("findTopCategory", () => {
  const { categories } = summarizeReports(
    reports("safe", "safe", "safe", "lottery", "scam", "scam"),
  );

  it.each(["medium", "high"] as const)(
    "names the most reported problem for %s",
    (level) => {
      expect(findTopCategory(categories, level)).toEqual({
        category: "scam",
        count: 2,
      });
    },
  );

  it("names safe for low", () => {
    expect(findTopCategory(categories, "low")).toEqual({
      category: "safe",
      count: 3,
    });
  });
});
