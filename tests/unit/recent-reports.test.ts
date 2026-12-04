import { describe, expect, it } from "vitest";

import { groupByNumber, type RecentReport } from "@/lib/recent-reports";
import type { ReportCategory } from "@/lib/risk";

/**
 * This is a fixed current time for every test. Reports count less as they get
 * older, so with the real time the expected risk levels would change one day
 * and the tests would fail.
 */
const NOW = new Date("2026-06-01T12:00:00Z");

/**
 * This builds one recent report about a number whose visible reports have the
 * given categories. Only these parts differ between the tests, so everything
 * else gets a normal value.
 */
function recentReport(
  e164: string,
  description: string,
  categories: ReportCategory[],
  hasVerifiedDispute = false,
): RecentReport {
  return {
    category: categories[0],
    channel: "call",
    description,
    createdAt: NOW,
    number: {
      e164,
      hasVerifiedDispute,
      reports: categories.map((category) => ({
        category,
        reporterWasNew: false,
        createdAt: NOW,
      })),
    },
  };
}

/**
 * These tests check how the newest reports become the cards of the home page
 * feed. A number must appear only once, and its risk level must match the one
 * on its own page, or visitors would not know which of the two to believe.
 */
describe("groupByNumber", () => {
  it("lists each number once, with its newest report", () => {
    const numbers = groupByNumber(
      [
        recentReport("+94700000001", "newest", ["scam", "scam"]),
        recentReport("+94700000002", "other", ["spam"]),
        recentReport("+94700000001", "older", ["scam", "scam"]),
      ],
      NOW,
    );

    expect(
      numbers.map(({ e164, latest }) => [e164, latest.description]),
    ).toEqual([
      ["+94700000001", "newest"],
      ["+94700000002", "other"],
    ]);
  });

  it("judges a number by all its reports, not only the recent one", () => {
    const [number] = groupByNumber(
      [recentReport("+94700000001", "newest", ["scam", "scam", "scam"])],
      NOW,
    );

    expect(number).toMatchObject({ level: "high", problems: 3, safe: 0 });
  });

  it("shows a number with fewer than 3 reports as unverified", () => {
    const [number] = groupByNumber(
      [recentReport("+94700000001", "newest", ["scam", "safe"])],
      NOW,
    );

    expect(number).toMatchObject({ level: "unverified", problems: 1, safe: 1 });
  });

  it("shows a high risk number with a verified dispute as disputed", () => {
    const [number] = groupByNumber(
      [recentReport("+94700000001", "newest", ["scam", "scam", "scam"], true)],
      NOW,
    );

    expect(number.level).toBe("disputed");
  });

  it("returns no numbers when there are no reports", () => {
    expect(groupByNumber([], NOW)).toEqual([]);
  });
});
