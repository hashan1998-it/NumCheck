import { useTranslations } from "next-intl";

import { MIN_REPORTS_FOR_RISK } from "@/lib/config";

/**
 * This is a title with a short list of points below it. All the help text on
 * the site uses it, so it looks the same everywhere.
 */
export function InfoSection({
  title,
  points,
}: Readonly<{ title: string; points: string[] }>) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-heading text-ink">{title}</h2>
      <ul className="flex list-disc flex-col gap-2 pl-5 text-body text-ink-secondary">
        {points.map((point) => (
          <li key={point}>{point}</li>
        ))}
      </ul>
    </section>
  );
}

/**
 * This explains where the risk levels come from, because a first-time visitor
 * sees them without knowing what they mean. The home page and the sidebar both
 * show it, so the text is kept in one place.
 */
export function HowItWorks() {
  const t = useTranslations("HowItWorks");

  return (
    <InfoSection
      title={t("title")}
      points={[
        t("source"),
        t("score"),
        t("unverified", { count: MIN_REPORTS_FOR_RISK }),
        t("low", { count: MIN_REPORTS_FOR_RISK }),
      ]}
    />
  );
}
