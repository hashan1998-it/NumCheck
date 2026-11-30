import { describe, expect, it } from "vitest";

import {
  AGE_WEIGHTS,
  BRIGADING_REPORTS,
  BRIGADING_WINDOW_HOURS,
  DESCRIPTION_MAX,
  DESCRIPTION_MIN,
  FEED_SIZE,
  FLAG_HOLD_COUNT,
  MIN_REPORTS_FOR_RISK,
  NEW_ACCOUNT_DAYS,
  NEW_ACCOUNT_WEIGHT,
  REPORT_RATE_LIMIT,
  REPORT_RATE_WINDOW_HOURS,
  RISK_HIGH_AT,
  RISK_MEDIUM_AT,
  SPAM_WEIGHT,
} from "@/lib/config";

describe("risk scoring values", () => {
  it("match design 7.4", () => {
    expect(NEW_ACCOUNT_DAYS).toBe(7);
    expect(MIN_REPORTS_FOR_RISK).toBe(3);
    expect(NEW_ACCOUNT_WEIGHT).toBe(0.5);
    expect(SPAM_WEIGHT).toBe(0.5);
    expect(RISK_MEDIUM_AT).toBe(1);
    expect(RISK_HIGH_AT).toBe(3);
  });

  it("put the medium threshold below the high threshold", () => {
    expect(RISK_MEDIUM_AT).toBeLessThan(RISK_HIGH_AT);
  });
});

describe("AGE_WEIGHTS", () => {
  it("match design 7.4", () => {
    expect(AGE_WEIGHTS).toEqual([
      { maxDays: 180, weight: 1 },
      { maxDays: 365, weight: 0.5 },
      { maxDays: Infinity, weight: 0.25 },
    ]);
  });

  it("list the age bands in ascending maxDays order", () => {
    const maxDays = AGE_WEIGHTS.map((band) => band.maxDays);
    expect(maxDays).toEqual([...maxDays].sort((a, b) => a - b));
  });

  it("give older age bands a lower weight", () => {
    const weights = AGE_WEIGHTS.map((band) => band.weight);
    expect(weights).toEqual([...weights].sort((a, b) => b - a));
  });

  it("end with an age band that matches every age", () => {
    expect(AGE_WEIGHTS.at(-1)?.maxDays).toBe(Infinity);
  });
});

describe("report and feed values", () => {
  it("match design 7.4", () => {
    expect(DESCRIPTION_MIN).toBe(10);
    expect(DESCRIPTION_MAX).toBe(500);
    expect(FEED_SIZE).toBe(20);
  });

  it("put the description minimum below the maximum", () => {
    expect(DESCRIPTION_MIN).toBeLessThan(DESCRIPTION_MAX);
  });
});

describe("display copies of database trigger values", () => {
  it("match design 4.3", () => {
    expect(REPORT_RATE_LIMIT).toBe(10);
    expect(REPORT_RATE_WINDOW_HOURS).toBe(24);
    expect(BRIGADING_REPORTS).toBe(5);
    expect(BRIGADING_WINDOW_HOURS).toBe(1);
    expect(FLAG_HOLD_COUNT).toBe(3);
  });
});
