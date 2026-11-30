import { getTranslations } from "next-intl/server";

import { Button } from "@/components/ui/button";

/** The home page. A placeholder until the search box (later tasks). */
export default async function Home() {
  const t = await getTranslations("Home");

  return (
    <main className="mx-auto flex w-full max-w-260 flex-1 flex-col items-start justify-center gap-4 px-4 py-10">
      <h1 className="text-display text-ink">{t("title")}</h1>
      <p className="text-lead text-ink-secondary">{t("lead")}</p>
      <Button>{t("check")}</Button>
    </main>
  );
}
