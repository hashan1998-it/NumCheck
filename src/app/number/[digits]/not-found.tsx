import { useTranslations } from "next-intl";

import { SearchPill } from "@/components/search-pill";

/**
 * This is shown when the address holds something that is not a phone number,
 * such as a link with a missing digit. It offers the search box, so the visitor
 * can type the number again without going back to the home page.
 */
export default function NumberNotFound() {
  const t = useTranslations("NumberNotFound");

  return (
    <main className="mx-auto flex w-full max-w-260 flex-1 flex-col items-start justify-center gap-4 px-4 py-10">
      <h1 className="text-heading-lg text-ink">{t("title")}</h1>
      <p className="text-body text-ink-secondary">{t("text")}</p>
      <SearchPill />
    </main>
  );
}
