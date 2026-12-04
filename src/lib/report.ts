import type { ReportCategory, RiskLevel } from "@/lib/risk";

/**
 * This is how a scam reached the person who reports it: a phone call, an SMS
 * or a WhatsApp message. The database only accepts these three values, and
 * the report card, the feed card and later the report form all show or ask
 * for the channel, so they share this one type instead of each writing the
 * list again.
 */
export type ReportChannel = "call" | "sms" | "whatsapp";

/**
 * This is one category together with how many reports chose it, for example 8
 * reports that said Scam.
 */
export type CategoryCount = {
  readonly category: ReportCategory;
  readonly count: number;
};

/**
 * This is what a number page says about all the visible reports together: how
 * many describe a problem, how many say the number is safe, and how many chose
 * each category, with the most chosen category first.
 */
export type ReportSummary = {
  readonly problems: number;
  readonly safe: number;
  readonly categories: readonly CategoryCount[];
};

/**
 * This counts a number's reports for its page. Every category except safe is a
 * problem, and a category nobody chose is left out. When two categories have
 * the same count, the order of the list below decides, so a problem comes
 * before safe and the page looks the same on every visit.
 */
export function summarizeReports(
  reports: readonly { readonly category: ReportCategory }[],
): ReportSummary {
  const counts: Record<ReportCategory, number> = {
    scam: 0,
    fake_bank: 0,
    lottery: 0,
    harassment: 0,
    spam: 0,
    safe: 0,
  };

  for (const { category } of reports) {
    counts[category] += 1;
  }

  const categories = (Object.keys(counts) as ReportCategory[])
    .map((category) => ({ category, count: counts[category] }))
    .filter(({ count }) => count > 0)
    .sort((a, b) => b.count - a.count);

  return {
    problems: reports.length - counts.safe,
    safe: counts.safe,
    categories,
  };
}

/**
 * This picks the category that the risk banner names, so that it agrees with
 * the risk level. A low risk number names safe, and any other level names the
 * problem that most people reported, even when more people chose safe than any
 * single problem.
 */
export function findTopCategory(
  categories: readonly CategoryCount[],
  level: RiskLevel,
): CategoryCount | undefined {
  return categories.find(
    ({ category }) => (category === "safe") === (level === "low"),
  );
}
