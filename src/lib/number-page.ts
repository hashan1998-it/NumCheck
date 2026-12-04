import type { ReportChannel } from "@/lib/report";
import type { VisibleReport } from "@/lib/risk";
import { createPublicClient } from "@/lib/supabase/public";

/**
 * This is one report as a number page shows it. It adds the text, the channel
 * and an id for React's list to the fields that the risk calculation needs, and
 * it holds nothing about the person who wrote the report.
 */
export type PublicReport = VisibleReport & {
  readonly id: string;
  readonly channel: ReportChannel;
  readonly description: string;
};

/**
 * This is everything the database knows about a number that may be shown on its
 * page: its visible reports with the newest first, the owner's published
 * response if there is one, and whether the owner has a verified dispute that is
 * still open.
 */
export type NumberDetails = {
  readonly reports: readonly PublicReport[];
  readonly ownerResponse: string | null;
  readonly hasVerifiedDispute: boolean;
};

/**
 * This loads the details of one number in a single request, so the page does
 * not wait for several answers one after another. A number that was never
 * reported has no row in the database and comes back with no reports. If the
 * database cannot be reached it throws an error, because an empty answer would
 * show "No reports yet" for a number that may be dangerous.
 */
export async function getNumberDetails(e164: string): Promise<NumberDetails> {
  const { data, error } = await createPublicClient()
    .from("phone_numbers")
    .select(
      `reports (
        id, category, channel, description, reporter_was_new, created_at
      ),
      public_owner_responses (owner_response),
      public_disputed_numbers (number_id)`,
    )
    .eq("e164", e164)
    .eq("reports.status", "visible")
    .order("created_at", { referencedTable: "reports", ascending: false })
    .maybeSingle();

  if (error) {
    throw new Error(`Could not load the number: ${error.message}`);
  }

  return {
    reports: (data?.reports ?? []).map((report) => ({
      id: report.id,
      category: report.category as PublicReport["category"],
      channel: report.channel as ReportChannel,
      description: report.description,
      reporterWasNew: report.reporter_was_new,
      createdAt: new Date(report.created_at),
    })),
    ownerResponse: data?.public_owner_responses[0]?.owner_response ?? null,
    hasVerifiedDispute: (data?.public_disputed_numbers.length ?? 0) > 0,
  };
}
