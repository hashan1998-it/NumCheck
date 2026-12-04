import { Scale } from "lucide-react";
import { useTranslations } from "next-intl";

/**
 * This shows the public response of a number's owner, after an admin has
 * checked that the number is theirs and published the text. It has the violet
 * color of a dispute and a title that says who wrote it, so visitors can tell
 * the owner's side apart from the reports.
 */
export function OwnerResponse({ text }: Readonly<{ text: string }>) {
  const t = useTranslations("OwnerResponse");

  return (
    <section className="flex flex-col gap-1 rounded-lg bg-risk-disputed-surface p-4">
      <h2 className="flex items-center gap-2 text-ui text-risk-disputed-text">
        <Scale className="size-4" strokeWidth={1.5} aria-hidden="true" />
        {t("title")}
      </h2>
      <p className="text-body wrap-anywhere text-ink">{text}</p>
    </section>
  );
}
