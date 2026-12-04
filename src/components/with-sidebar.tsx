import { useTranslations } from "next-intl";

import { HowItWorks, InfoSection } from "@/components/info-section";

/**
 * This puts a sidebar next to a page's main content. Its two cards explain how
 * the risk levels work and how to write a good report, because a first-time
 * visitor knows neither. On phones the cards come after the main content, so
 * the visitor sees the reports first.
 */
export function WithSidebar({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const t = useTranslations("Guidelines");

  return (
    <div className="mx-auto flex w-full max-w-260 flex-1 flex-col gap-6 px-4 py-6 md:flex-row">
      <div className="min-w-0 md:flex-1">{children}</div>
      <aside className="flex flex-col gap-2 md:w-75 md:shrink-0">
        <div className="rounded-lg border border-hairline bg-surface p-4">
          <HowItWorks />
        </div>
        <div className="rounded-lg border border-hairline bg-surface p-4">
          <InfoSection
            title={t("title")}
            points={[t("describe"), t("privacy"), t("safe")]}
          />
        </div>
      </aside>
    </div>
  );
}
