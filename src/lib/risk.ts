import {
  AGE_WEIGHTS,
  MIN_REPORTS_FOR_RISK,
  NEW_ACCOUNT_WEIGHT,
  RISK_HIGH_AT,
  RISK_MEDIUM_AT,
  SPAM_WEIGHT,
} from "@/lib/config";

/**
 * This is the kind of problem a user picks when they report a number. The
 * categories `scam`, `fake_bank`, `lottery` and `harassment` are real
 * problems and count fully. A `spam` report is about marketing calls, which
 * are annoying but less harmful, so it counts half. A `safe` report means
 * the user knows the caller and it is fine, so it counts against the
 * others. Each report needs a category because a scam report and a safe
 * report must move the risk level in opposite directions.
 */
export type ReportCategory =
  "scam" | "fake_bank" | "lottery" | "harassment" | "spam" | "safe";

/**
 * This is one report as the risk calculation sees it: its category,
 * whether the reporter's account was new when they reported, and the date
 * the report was made. These three things are all the risk level depends
 * on, so nothing else is passed in. Only reports that are shown on the
 * page should be given, because reports hidden by moderators must not make
 * a number look more or less risky.
 */
export type VisibleReport = {
  category: ReportCategory;
  reporterWasNew: boolean;
  createdAt: Date;
};

/**
 * These are the five risk levels a number's page can show. A number is
 * `unverified` when it has fewer than 3 reports, because that is not
 * enough to judge it. Otherwise it is `low` when the net score is below 1,
 * `medium` when the score is from 1 up to 3, and `high` when it is 3 or
 * more. It is `disputed` when it would be `high` but the owner has proved
 * the number is theirs and is challenging the reports. The page shows a
 * different icon, color and text for each level.
 */
export type RiskLevel = "unverified" | "low" | "medium" | "high" | "disputed";

/**
 * This is what `calculateRisk` returns: the level to show and the net
 * score that the level came from. Users only see the level, but the score
 * is returned too, even for `unverified`, so that when a number shows a
 * surprising level we can see the exact score behind it.
 */
export type RiskResult = { level: RiskLevel; netScore: number };

/**
 * This is the number of milliseconds in one day. Subtracting two dates in
 * JavaScript gives the difference in milliseconds, so this is used to turn
 * that difference into days.
 */
const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * This table says what each category does to the net score. A factor of 1
 * adds the report's weight, 0.5 (spam) adds half of it, and -1 subtracts
 * it, so one safe report cancels out one problem report. TypeScript
 * requires every category to be in this table, so a category added later
 * cannot be left out of the score by mistake.
 */
const CATEGORY_FACTOR: Record<ReportCategory, number> = {
  scam: 1,
  fake_bank: 1,
  lottery: 1,
  harassment: 1,
  spam: SPAM_WEIGHT,
  safe: -1,
};

/**
 * This gives how much a report counts based on its age. A report counts 1
 * if it is up to 180 days old, 0.5 if it is up to 365 days old, and 0.25
 * if it is older. Age is counted in whole days, so a report that is 180
 * days and 23 hours old still counts 1. Old reports count less because
 * phone numbers get passed on, and an old report may be about someone who
 * no longer has the number.
 */
function ageWeight(createdAt: Date, now: Date): number {
  const ageDays = Math.floor((now.getTime() - createdAt.getTime()) / DAY_MS);
  const band = AGE_WEIGHTS.find(({ maxDays }) => ageDays <= maxDays);

  return band?.weight ?? AGE_WEIGHTS[AGE_WEIGHTS.length - 1].weight;
}

/**
 * This gives how much one report counts in total. It starts at 1, is
 * halved if the reporter's account was new, and is then multiplied by the
 * age weight. For example, a report from a new account that is 200 days
 * old counts 0.5 × 0.5 = 0.25. New accounts count half so that one person
 * who makes many new accounts cannot push a number to High on their own.
 */
function reportWeight(report: VisibleReport, now: Date): number {
  const accountWeight = report.reporterWasNew ? NEW_ACCOUNT_WEIGHT : 1;

  return accountWeight * ageWeight(report.createdAt, now);
}

/**
 * This turns a net score into a level. A score below 1 is `low`, a score
 * from 1 up to 3 is `medium`, and a score of 3 or more is `high`. Only
 * these three levels come from the score alone. The other two need more
 * information, so `calculateRisk` decides them: `unverified` needs the
 * number of reports, and `disputed` needs to know about the dispute.
 */
function levelForScore(netScore: number): "low" | "medium" | "high" {
  if (netScore < RISK_MEDIUM_AT) {
    return "low";
  }

  if (netScore < RISK_HIGH_AT) {
    return "medium";
  }

  return "high";
}

/**
 * This works out a number's risk level from its reports. It adds up the
 * weight of every report, with problem reports adding and safe reports
 * subtracting. If there are fewer than 3 reports, the number is
 * `unverified` whatever the score is. Otherwise the score decides between
 * `low`, `medium` and `high`. A `low` number stays `unverified` unless at
 * least half of its reports say safe, because old problem reports also give
 * a low score and must not make a number look safe. A `high` number with a
 * verified dispute becomes `disputed`. The current time is passed in as
 * `now` instead of being read from the clock, so the same reports always
 * give the same level and the tests do not start failing as days pass.
 */
export function calculateRisk(
  reports: readonly VisibleReport[],
  hasVerifiedDispute: boolean,
  now: Date,
): RiskResult {
  const netScore = reports.reduce(
    (sum, report) =>
      sum + CATEGORY_FACTOR[report.category] * reportWeight(report, now),
    0,
  );

  if (reports.length < MIN_REPORTS_FOR_RISK) {
    return { level: "unverified", netScore };
  }

  const level = levelForScore(netScore);
  const safeCount = reports.filter(
    ({ category }) => category === "safe",
  ).length;

  if (level === "low" && safeCount * 2 < reports.length) {
    return { level: "unverified", netScore };
  }

  if (level === "high" && hasVerifiedDispute) {
    return { level: "disputed", netScore };
  }

  return { level, netScore };
}
