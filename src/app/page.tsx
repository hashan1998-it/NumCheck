import { getTranslations } from "next-intl/server";

import { SearchPill } from "@/components/search-pill";

/**
 * This is the home page. Its search box comes first, because most visitors
 * arrive while an unknown number is calling or has just called, and they want
 * to check that one number before they do anything else.
 */
export default async function Home() {
  const t = await getTranslations("Home");

  return (
    <main className="mx-auto flex w-full max-w-260 flex-1 flex-col items-start justify-center gap-4 px-4 py-10">
      <h1 className="text-display text-ink">{t("title")}</h1>
      <p className="text-lead text-ink-secondary">{t("lead")}</p>
      <SearchPill />
    </main>
  );
}
