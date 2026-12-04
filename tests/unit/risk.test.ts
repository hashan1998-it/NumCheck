import { describe, expect, it } from "vitest";

import {
  calculateRisk,
  type ReportCategory,
  type VisibleReport,
} from "@/lib/risk";

/**
 * This is a fixed "today" that every test counts report ages from. If the
 * tests used the real date, a report made "10 days old" today would be in
 * a different age band six months from now, and the tests would fail.
 */
const NOW = new Date("2026-06-01T12:00:00Z");
/**
 * This is the number of milliseconds in one day. JavaScript dates work in
 * milliseconds, so a report 10 days old is made at `NOW` minus 10 times
 * this value.
 */
const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * This builds one report of the given category, made `daysOld` days before
 * `NOW`, from an older account unless `wasNew` is true. It lets each test
 * write only the part it is testing, such as
 * `report("scam", { wasNew: true })`, while everything else gets a normal
 * value.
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

/**
 * This gives `count` copies of the same report. A number needs at least 3
 * reports to get any level other than `unverified`, so most tests need
 * several reports at once.
 */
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
      const reports = [
        report("scam"),
        report("scam", { wasNew: true }),
        report("safe", { wasNew: true }),
        report("safe", { daysOld: 400 }),
      ];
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

  /**
   * These tests check that old or weak problem reports never make a number look
   * safe. Their score is low only because they count less, so without this rule
   * three old scam reports would show a green Low risk.
   */
  describe("low risk needs safe reports", () => {
    it("is unverified when nobody said safe", () => {
      const reports = repeat(3, report("scam", { daysOld: 400 }));
      expect(calculateRisk(reports, false, NOW)).toEqual({
        level: "unverified",
        netScore: 0.75,
      });
    });

    it("is unverified when fewer than half said safe", () => {
      const reports = [
        ...repeat(3, report("scam", { daysOld: 400 })),
        report("safe"),
      ];
      expect(calculateRisk(reports, false, NOW)).toEqual({
        level: "unverified",
        netScore: -0.25,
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
