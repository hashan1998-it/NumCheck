import { MessageSquare } from "lucide-react";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { io } from "next/cache";

import { NumberCard } from "@/components/number-card";
import { getRecentReports, groupByNumber } from "@/lib/recent-reports";

/**
 * This is the feed of recently reported numbers on the home page, with the
 * newest report first. It waits for a real visit before it asks the database,
 * because the app is also built in places that have no database.
 */
export async function RecentReports() {
  await io();

  const t = await getTranslations("RecentReports");
  const reports = await getRecentReports();
  const now = new Date();
  const numbers = groupByNumber(reports, now);

  if (numbers.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-lg border border-hairline bg-surface px-4 py-10 text-center">
        <MessageSquare
          className="size-6 text-ink-secondary"
          strokeWidth={1.5}
          aria-hidden="true"
        />
        <p className="text-body text-ink">{t("empty")}</p>
      </div>
    );
  }

  return (
    <ul className="flex flex-col gap-2">
      {numbers.map((number) => (
        <li key={number.e164}>
          <NumberCard {...number} now={now} />
        </li>
      ))}
    </ul>
  );
}

/**
 * This is shown while the feed is loading. It has gray blocks the size of the
 * cards, so the visitor sees that something is coming. The blocks mean nothing
 * to a screen reader, which hears "Loading recent reports" instead.
 */
export function RecentReportsLoading() {
  const t = useTranslations("RecentReports");

  return (
    <div className="flex flex-col gap-2">
      <p role="status" className="sr-only">
        {t("loading")}
      </p>
      {[1, 2, 3].map((card) => (
        <div
          key={card}
          className="h-39 rounded-lg bg-hairline"
          aria-hidden="true"
        />
      ))}
    </div>
  );
}
