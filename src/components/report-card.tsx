import { useFormatter, useTranslations } from "next-intl";

import type { ReportChannel } from "@/lib/report";
import type { ReportCategory } from "@/lib/risk";

/**
 * This shows one report on a number page: what kind of problem it was, how it
 * arrived, how long ago it was reported and the reporter's full text. It takes
 * nothing about the reporter, so no name, picture or id can end up on the page.
 * The current time is passed in as `now`, so every report on a page is measured
 * from the same moment.
 */
export function ReportCard({
  category,
  channel,
  description,
  createdAt,
  now,
}: Readonly<{
  category: ReportCategory;
  channel: ReportChannel;
  description: string;
  createdAt: Date;
  now: Date;
}>) {
  const tCategory = useTranslations("Category");
  const tChannel = useTranslations("Channel");
  const format = useFormatter();

  return (
    <article className="flex flex-col gap-2 rounded-lg border border-hairline bg-surface p-4">
      <div className="flex flex-wrap items-center gap-2 text-caption text-ink-secondary">
        <span className="rounded-full bg-canvas px-3 py-1 text-ui text-ink">
          {tCategory(category)}
        </span>
        <span>{tChannel(channel)}</span>
        <span aria-hidden="true">·</span>
        <time dateTime={createdAt.toISOString()}>
          {format.relativeTime(createdAt, now)}
        </time>
      </div>
      <p className="text-body wrap-anywhere text-ink">{description}</p>
    </article>
  );
}
