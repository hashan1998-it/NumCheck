import { useTranslations } from "next-intl";

import { RISK_STYLES } from "@/components/risk-styles";
import type { ReportCategory, RiskLevel } from "@/lib/risk";
import { cn } from "@/lib/utils";

/**
 * This is the category that most reports about a number chose, with how many
 * reports chose it. The banner names it in its summary, for example "8 said
 * Scam", so a visitor learns what kind of problem people reported without
 * reading every report.
 */
export type TopCategory = {
  readonly category: ReportCategory;
  readonly count: number;
};

/**
 * This shows a number's risk level at the top of its page as a colored card.
 * The first line is the level's icon and label in large text, and the second
 * line is a neutral summary such as "12 people reported this number. 8 said
 * Scam." The summary only states what people reported and never calls the
 * owner a scammer, because the reports are opinions that NumCheck does not
 * check. An unverified number and a disputed number get a fixed sentence
 * instead of counts, because for them the counts would suggest a verdict
 * that has not been reached. The sentence is built here from message
 * templates, so the wording rules live in one place.
 */
export function RiskBanner({
  level,
  reportCount,
  topCategory,
  className,
}: Readonly<{
  level: RiskLevel;
  reportCount: number;
  topCategory?: TopCategory;
  className?: string;
}>) {
  const tRisk = useTranslations("Risk");
  const tCategory = useTranslations("Category");
  const t = useTranslations("RiskBanner");
  const { icon: Icon, banner, title } = RISK_STYLES[level];

  let summary: string;
  if (level === "unverified" || level === "disputed") {
    summary = t(level);
  } else {
    summary = t("reported", { count: reportCount });
    if (topCategory) {
      summary += ` ${t("topCategory", {
        count: topCategory.count,
        category: tCategory(topCategory.category),
      })}`;
    }
  }

  return (
    <div
      className={cn("flex flex-col gap-1 rounded-lg p-4", banner, className)}
    >
      <p className={cn("flex items-center gap-2 text-heading-lg", title)}>
        <Icon className="size-6" strokeWidth={1.5} aria-hidden="true" />
        {tRisk(level)}
      </p>
      <p className="text-body text-ink">{summary}</p>
    </div>
  );
}
