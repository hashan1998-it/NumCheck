import { Check, TriangleAlert } from "lucide-react";
import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";

/**
 * This shows how many people reported a number as a problem and how many said
 * it is safe, as one pill with two halves: a red warning icon with the
 * problem count on the left and a green check with the safe count on the
 * right. Every category except safe counts as a problem, spam included,
 * because spam is still a reason not to pick up. Seeing both counts side by
 * side lets a visitor judge a number at a glance, for example 11 against 2.
 * The pill only shows icons and digits, so it is marked as one image whose
 * label is the full sentence "11 problem reports, 2 safe reports", which is
 * what screen readers read out instead of the bare digits.
 */
export function TallyPill({
  problems,
  safe,
  className,
}: Readonly<{ problems: number; safe: number; className?: string }>) {
  const t = useTranslations("TallyPill");

  return (
    <span
      role="img"
      aria-label={t("label", { problems, safe })}
      className={cn(
        "inline-flex shrink-0 items-center rounded-full border border-hairline bg-surface text-ui",
        className,
      )}
    >
      <span className="flex items-center gap-1.5 px-3 py-1 text-risk-high-text">
        <TriangleAlert
          className="size-4"
          strokeWidth={1.5}
          aria-hidden="true"
        />
        {problems}
      </span>
      <span className="h-4 w-px bg-hairline" aria-hidden="true" />
      <span className="flex items-center gap-1.5 px-3 py-1 text-risk-low-text">
        <Check className="size-4" strokeWidth={1.5} aria-hidden="true" />
        {safe}
      </span>
    </span>
  );
}
