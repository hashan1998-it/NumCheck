import type { Metadata } from "next";
import { CircleDashed } from "lucide-react";
import { getTranslations } from "next-intl/server";
import Link from "next/link";
import { notFound } from "next/navigation";

import { CategoryBreakdown } from "@/components/category-breakdown";
import { OwnerResponse } from "@/components/owner-response";
import { PhoneNumber } from "@/components/phone-number";
import { ReportCard } from "@/components/report-card";
import { RiskBanner } from "@/components/risk-banner";
import { TallyPill } from "@/components/tally-pill";
import { Button } from "@/components/ui/button";
import { getNumberDetails } from "@/lib/number-page";
import { formatInternational, formatLocal, fromDigits } from "@/lib/phone";
import { summarizeReports } from "@/lib/report";
import { calculateRisk } from "@/lib/risk";

/**
 * This sets the title and description that search engines show for a number.
 * Both contain the number in the local and the international form, because
 * people search for a missed call in whichever form their phone showed it.
 */
export async function generateMetadata({
  params,
}: PageProps<"/number/[digits]">): Promise<Metadata> {
  const e164 = fromDigits((await params).digits);

  if (e164 === null) {
    notFound();
  }

  const t = await getTranslations("NumberPage");
  const local = formatLocal(e164);
  const international = formatInternational(e164);
  const number =
    local === international ? local : `${local} (${international})`;

  return {
    title: t("metaTitle", { number }),
    description: t("metaDescription", { number }),
  };
}

/**
 * This is the public page of one phone number. It shows the risk level, how
 * many people reported the number and for what, the owner's response and every
 * visible report. The risk level is worked out on each visit, because reports
 * count less as they get older and a saved level would go out of date.
 */
export default async function NumberPage({
  params,
}: PageProps<"/number/[digits]">) {
  const { digits } = await params;
  const e164 = fromDigits(digits);

  if (e164 === null) {
    notFound();
  }

  const t = await getTranslations("NumberPage");
  const details = await getNumberDetails(e164);
  const { reports, ownerResponse, hasVerifiedDispute } = details;
  const now = new Date();
  const { level } = calculateRisk(reports, hasVerifiedDispute, now);
  const { problems, safe, categories } = summarizeReports(reports);
  const isLocal = formatLocal(e164) !== formatInternational(e164);

  return (
    <main className="mx-auto flex w-full max-w-260 flex-1 flex-col gap-6 px-4 py-6">
      <div className="flex flex-col gap-1">
        <h1>
          <PhoneNumber e164={e164} size="number-xl" />
        </h1>
        {isLocal && (
          <p>
            <PhoneNumber
              e164={e164}
              international
              className="text-ink-secondary"
            />
          </p>
        )}
      </div>

      {reports.length === 0 ? (
        <div className="flex flex-col items-center gap-4 rounded-lg border border-hairline bg-surface px-4 py-10 text-center">
          <CircleDashed
            className="size-6 text-ink-secondary"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          <p className="text-body text-ink">{t("empty")}</p>
        </div>
      ) : (
        <>
          <div className="flex flex-col items-start gap-3">
            <RiskBanner
              level={level}
              reportCount={reports.length}
              topCategory={categories[0]}
              className="w-full"
            />
            <TallyPill problems={problems} safe={safe} />
          </div>
          <section className="flex flex-col gap-3 rounded-lg border border-hairline bg-surface p-4">
            <h2 className="text-heading text-ink">{t("breakdown")}</h2>
            <CategoryBreakdown categories={categories} />
          </section>
        </>
      )}

      <Button asChild className="self-start">
        <Link href={`/number/${digits}/report`}>{t("report")}</Link>
      </Button>

      {ownerResponse && <OwnerResponse text={ownerResponse} />}

      {reports.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="text-heading text-ink">
            {t("reports", { count: reports.length })}
          </h2>
          <ul className="flex flex-col gap-2">
            {reports.map(
              ({ id, category, channel, description, createdAt }) => (
                <li key={id}>
                  <ReportCard
                    category={category}
                    channel={channel}
                    description={description}
                    createdAt={createdAt}
                    now={now}
                  />
                </li>
              ),
            )}
          </ul>
        </section>
      )}

      <Button asChild variant="link" className="self-start px-0">
        <Link href={`/dispute?number=${digits}`}>{t("mine")}</Link>
      </Button>
    </main>
  );
}
