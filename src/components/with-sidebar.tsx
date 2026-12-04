import { useTranslations } from "next-intl";

import { MIN_REPORTS_FOR_RISK } from "@/lib/config";

/**
 * This is one card in the sidebar: a title and a short list of points. Both
 * cards use it, so they always look the same.
 */
function SidebarCard({
  title,
  points,
}: Readonly<{ title: string; points: string[] }>) {
  return (
    <section className="flex flex-col gap-3 rounded-lg border border-hairline bg-surface p-4">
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
 * This puts a sidebar next to a page's main content. Its two cards explain how
 * the risk levels work and how to write a good report, because a first-time
 * visitor knows neither. On phones the cards come after the main content, so
 * the visitor sees the reports first.
 */
export function WithSidebar({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const t = useTranslations("Sidebar");

  return (
    <div className="mx-auto flex w-full max-w-260 flex-1 flex-col gap-6 px-4 py-6 md:flex-row">
      <div className="min-w-0 md:flex-1">{children}</div>
      <aside className="flex flex-col gap-2 md:w-75 md:shrink-0">
        <SidebarCard
          title={t("howTitle")}
          points={[
            t("howSource"),
            t("howScore"),
            t("howUnverified", { count: MIN_REPORTS_FOR_RISK }),
            t("howLow", { count: MIN_REPORTS_FOR_RISK }),
          ]}
        />
        <SidebarCard
          title={t("guidelinesTitle")}
          points={[
            t("guidelinesDescribe"),
            t("guidelinesPrivacy"),
            t("guidelinesSafe"),
          ]}
        />
      </aside>
    </div>
  );
}
