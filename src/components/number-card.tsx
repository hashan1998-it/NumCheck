import Link from "next/link";
import { useFormatter, useTranslations } from "next-intl";

import { PhoneNumber } from "@/components/phone-number";
import { RiskBadge } from "@/components/risk-badge";
import { TallyPill } from "@/components/tally-pill";
import { toDigits } from "@/lib/phone";
import type { ReportChannel } from "@/lib/report";
import type { ReportCategory, RiskLevel } from "@/lib/risk";

/**
 * This is the newest visible report about a number, as the feed card shows
 * it: what kind of problem it was, how it arrived, what the reporter wrote
 * and when. Only the newest report is shown on the card, because the feed is
 * about what is happening right now.
 */
export type LatestReport = {
  readonly category: ReportCategory;
  readonly channel: ReportChannel;
  readonly description: string;
  readonly createdAt: Date;
};

/**
 * This shows one number in the recent reports feed as a card: the number and
 * its risk badge on top, the newest report's category and channel next to
 * the tally of problem and safe reports, the first line of the newest
 * description, and how long ago it was reported, such as "5 minutes ago".
 * The whole card is one link to the number's page, so it is easy to tap on a
 * phone. The current time is passed in as `now` instead of being read from
 * the clock, so the server and the browser show the same time text and the
 * same card always looks the same in tests.
 */
export function NumberCard({
  e164,
  level,
  problems,
  safe,
  latest,
  now,
}: Readonly<{
  e164: string;
  level: RiskLevel;
  problems: number;
  safe: number;
  latest: LatestReport;
  now: Date;
}>) {
  const tCategory = useTranslations("Category");
  const tChannel = useTranslations("Channel");
  const format = useFormatter();

  return (
    <Link
      href={`/number/${toDigits(e164)}`}
      className="flex w-full flex-col gap-2 rounded-lg border border-hairline bg-surface p-4 transition-colors duration-fast ease-standard hover:border-hairline-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring focus-visible:outline-solid"
    >
      <span className="flex items-center justify-between gap-3">
        <PhoneNumber e164={e164} />
        <RiskBadge level={level} />
      </span>
      <span className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-ui text-ink-secondary">
          {tCategory(latest.category)} · {tChannel(latest.channel)}
        </span>
        <TallyPill problems={problems} safe={safe} />
      </span>
      <span className="truncate text-body text-ink">
        &ldquo;{latest.description}&rdquo;
      </span>
      <time
        dateTime={latest.createdAt.toISOString()}
        className="self-end rounded-md bg-canvas px-2 py-0.5 text-caption text-ink-secondary"
      >
        {format.relativeTime(latest.createdAt, now)}
      </time>
    </Link>
  );
}
