import { Suspense } from "react";
import { getTranslations } from "next-intl/server";

import {
  RecentReports,
  RecentReportsLoading,
} from "@/components/recent-reports";
import { RecentReportsError } from "@/components/recent-reports-error";
import { SearchPill } from "@/components/search-pill";

/**
 * This is the home page. Its search box comes first, because most visitors
 * arrive while an unknown number is calling or has just called, and they want
 * to check that one number before they do anything else. The recent reports
 * below it load on their own, so the search box never waits for them.
 */
export default async function Home() {
  const t = await getTranslations("Home");

  return (
    <main className="mx-auto flex w-full max-w-260 flex-1 flex-col gap-10 px-4 py-10">
      <div className="flex flex-col items-start gap-4">
        <h1 className="text-display text-ink">{t("title")}</h1>
        <p className="text-lead text-ink-secondary">{t("lead")}</p>
        <SearchPill />
      </div>
      <section className="flex w-full max-w-171 flex-col gap-3">
        <h2 className="text-heading text-ink">{t("recent")}</h2>
        <RecentReportsError>
          <Suspense fallback={<RecentReportsLoading />}>
            <RecentReports />
          </Suspense>
        </RecentReportsError>
      </section>
    </main>
  );
}
