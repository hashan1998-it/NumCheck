import { FEED_SIZE } from "@/lib/config";
import { summarizeReports, type ReportChannel } from "@/lib/report";
import {
  calculateRisk,
  type ReportCategory,
  type RiskLevel,
  type VisibleReport,
} from "@/lib/risk";
import { createPublicClient } from "@/lib/supabase/public";

/**
 * This is one of the newest reports, together with the number it is about. The
 * number comes with all of its visible reports, because its risk level depends
 * on every one of them and not only on the newest.
 */
export type RecentReport = {
  readonly category: ReportCategory;
  readonly channel: ReportChannel;
  readonly description: string;
  readonly createdAt: Date;
  readonly number: {
    readonly e164: string;
    readonly reports: readonly VisibleReport[];
    readonly hasVerifiedDispute: boolean;
  };
};

/**
 * This is one number as the home page feed shows it: its current risk level,
 * how many people reported a problem, how many said it is safe, and its newest
 * report.
 */
export type RecentNumber = {
  readonly e164: string;
  readonly level: RiskLevel;
  readonly problems: number;
  readonly safe: number;
  readonly latest: RecentReport;
};

/**
 * This loads the newest visible reports for the home page feed, with the newest
 * first. Everything comes in a single request, so the feed does not wait for
 * several answers one after another. If the database cannot be reached it
 * throws an error, because an empty answer would claim that nobody has reported
 * anything.
 */
export async function getRecentReports(): Promise<RecentReport[]> {
  const { data, error } = await createPublicClient()
    .from("reports")
    .select(
      `category, channel, description, created_at,
      phone_numbers (
        e164,
        reports (category, reporter_was_new, created_at),
        public_disputed_numbers (number_id)
      )`,
    )
    .eq("status", "visible")
    .eq("phone_numbers.reports.status", "visible")
    .order("created_at", { ascending: false })
    .limit(FEED_SIZE);

  if (error) {
    throw new Error(`Could not load the recent reports: ${error.message}`);
  }

  return data.map((report) => ({
    category: report.category as ReportCategory,
    channel: report.channel as ReportChannel,
    description: report.description,
    createdAt: new Date(report.created_at),
    number: {
      e164: report.phone_numbers.e164,
      reports: report.phone_numbers.reports.map((other) => ({
        category: other.category as ReportCategory,
        reporterWasNew: other.reporter_was_new,
        createdAt: new Date(other.created_at),
      })),
      hasVerifiedDispute:
        report.phone_numbers.public_disputed_numbers.length > 0,
    },
  }));
}

/**
 * This turns the newest reports into a list of numbers for the feed. A number
 * that was reported several times appears once, with its newest report, so one
 * busy number does not fill the feed with cards that look the same. The reports
 * must be given with the newest first.
 */
export function groupByNumber(
  reports: readonly RecentReport[],
  now: Date,
): RecentNumber[] {
  const newest = new Map<string, RecentReport>();

  for (const report of reports) {
    if (!newest.has(report.number.e164)) {
      newest.set(report.number.e164, report);
    }
  }

  return [...newest.values()].map((latest) => {
    const { e164, reports, hasVerifiedDispute } = latest.number;
    const { problems, safe } = summarizeReports(reports);
    const { level } = calculateRisk(reports, hasVerifiedDispute, now);

    return { e164, level, problems, safe, latest };
  });
}
