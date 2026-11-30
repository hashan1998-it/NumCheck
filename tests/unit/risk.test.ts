import { describe, expect, it } from "vitest";

import {
  calculateRisk,
  type ReportCategory,
  type VisibleReport,
} from "@/lib/risk";

/**
 * A fixed "today" for every test. If the tests used the real date, a report
 * built as "10 days old" today would be in another age band in six months.
 */
const NOW = new Date("2026-06-01T12:00:00Z");
/** Milliseconds in one day, because `Date` math works in milliseconds. */
const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Builds a report `daysOld` days before `NOW`, from an older account unless
 * `wasNew` is set, so each test shows only the fields it is about.
 */
function report(
  category: ReportCategory,
  { daysOld = 0, wasNew = false } = {},
): VisibleReport {
  return {
    category,
    reporterWasNew: wasNew,
    createdAt: new Date(NOW.getTime() - daysOld * DAY_MS),
  };
}

/** `count` copies of one report, for tests that need several equal ones. */
function repeat(count: number, item: VisibleReport): VisibleReport[] {
  return Array.from({ length: count }, () => item);
}

describe("calculateRisk", () => {
  describe("minimum number of reports", () => {
    it("is unverified with no reports", () => {
      expect(calculateRisk([], false, NOW)).toEqual({
        level: "unverified",
        netScore: 0,
      });
    });

    it("is unverified with fewer than 3 reports, but still gives the score", () => {
      expect(calculateRisk(repeat(2, report("scam")), false, NOW)).toEqual({
        level: "unverified",
        netScore: 2,
      });
    });

    it("counts safe reports towards the minimum", () => {
      expect(calculateRisk(repeat(3, report("safe")), false, NOW)).toEqual({
        level: "low",
        netScore: -3,
      });
    });
  });

  describe("level boundaries", () => {
    it("is low just below 1", () => {
      const reports = repeat(3, report("spam", { wasNew: true }));
      expect(calculateRisk(reports, false, NOW)).toEqual({
        level: "low",
        netScore: 0.75,
      });
    });

    it("is medium at exactly 1", () => {
      const reports = [report("scam"), report("scam"), report("safe")];
      expect(calculateRisk(reports, false, NOW)).toEqual({
        level: "medium",
        netScore: 1,
      });
    });

    it("is medium just below 3", () => {
      const reports = [
        report("scam"),
        report("scam"),
        report("scam", { wasNew: true }),
      ];
      expect(calculateRisk(reports, false, NOW)).toEqual({
        level: "medium",
        netScore: 2.5,
      });
    });

    it("is high at exactly 3", () => {
      expect(calculateRisk(repeat(3, report("scam")), false, NOW)).toEqual({
        level: "high",
        netScore: 3,
      });
    });
  });

  describe("report weights", () => {
    it("counts every negative category at full weight", () => {
      const reports = [
        report("scam"),
        report("fake_bank"),
        report("lottery"),
        report("harassment"),
      ];
      expect(calculateRisk(reports, false, NOW).netScore).toBe(4);
    });

    it("counts a report from a new account at half weight", () => {
      const reports = repeat(3, report("scam", { wasNew: true }));
      expect(calculateRisk(reports, false, NOW).netScore).toBe(1.5);
    });

    it("counts a spam report at half weight", () => {
      expect(
        calculateRisk(repeat(3, report("spam")), false, NOW).netScore,
      ).toBe(1.5);
    });

    it("lowers the score with safe reports", () => {
      const reports = [
        ...repeat(4, report("scam")),
        ...repeat(2, report("safe")),
      ];
      expect(calculateRisk(reports, false, NOW)).toEqual({
        level: "medium",
        netScore: 2,
      });
    });

    it("multiplies the new-account, spam and age weights together", () => {
      const reports = repeat(4, report("spam", { daysOld: 400, wasNew: true }));
      expect(calculateRisk(reports, false, NOW).netScore).toBe(0.25);
    });
  });

  describe("age weight", () => {
    it.each([
      { daysOld: 0, netScore: 3 },
      { daysOld: 180, netScore: 3 },
      { daysOld: 180.9, netScore: 3 },
      { daysOld: 181, netScore: 1.5 },
      { daysOld: 365, netScore: 1.5 },
      { daysOld: 366, netScore: 0.75 },
      { daysOld: 3650, netScore: 0.75 },
    ])(
      "gives 3 scam reports $daysOld days old a score of $netScore",
      ({ daysOld, netScore }) => {
        const reports = repeat(3, report("scam", { daysOld }));
        expect(calculateRisk(reports, false, NOW).netScore).toBe(netScore);
      },
    );

    it("counts a report dated after now at full weight", () => {
      const reports = repeat(3, report("scam", { daysOld: -1 }));
      expect(calculateRisk(reports, false, NOW).netScore).toBe(3);
    });
  });

  describe("verified dispute", () => {
    it("shows high as disputed", () => {
      expect(calculateRisk(repeat(3, report("scam")), true, NOW)).toEqual({
        level: "disputed",
        netScore: 3,
      });
    });

    it("keeps medium as medium", () => {
      const reports = [report("scam"), report("scam"), report("safe")];
      expect(calculateRisk(reports, true, NOW).level).toBe("medium");
    });

    it("keeps low as low", () => {
      expect(calculateRisk(repeat(3, report("safe")), true, NOW).level).toBe(
        "low",
      );
    });

    it("keeps unverified as unverified", () => {
      expect(calculateRisk(repeat(2, report("scam")), true, NOW).level).toBe(
        "unverified",
      );
    });
  });
});
