import { Suspense } from "react";
import { getTranslations } from "next-intl/server";

import { HowItWorks } from "@/components/info-section";
import {
  RecentReports,
  RecentReportsLoading,
} from "@/components/recent-reports";
import { RecentReportsError } from "@/components/recent-reports-error";
import { SearchPill } from "@/components/search-pill";

/**
 * This is the home page. Its search box comes first, because most visitors
 * arrive while an unknown number is calling or has just called, and they want
 * to check that one number before they do anything else. It has a tall section
 * to itself, so the reports below do not compete with it, but the first of them
 * still shows at the bottom of the screen. The reports load on their own, so
 * the search box never waits for them. The explanation of the risk levels comes
 * last, so it does not push the reports down.
 */
export default async function Home() {
  const t = await getTranslations("Home");

  return (
    <main className="flex flex-1 flex-col">
      <section className="flex min-h-120 flex-col items-center justify-center gap-4 border-b border-hairline bg-surface px-4 py-10">
        <h1 className="text-center text-display text-ink">{t("title")}</h1>
        <p className="text-center text-lead text-balance text-ink-secondary">
          {t("lead")}
        </p>
        <SearchPill />
      </section>
      <section className="mx-auto flex w-full max-w-179 flex-col gap-3 px-4 py-10">
        <h2 className="text-heading text-ink">{t("recent")}</h2>
        <RecentReportsError>
          <Suspense fallback={<RecentReportsLoading />}>
            <RecentReports />
          </Suspense>
        </RecentReportsError>
      </section>
      <div className="border-t border-hairline bg-surface">
        <div className="mx-auto w-full max-w-179 px-4 py-10">
          <HowItWorks />
        </div>
      </div>
    </main>
  );
}
