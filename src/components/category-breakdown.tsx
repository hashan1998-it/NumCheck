import { useTranslations } from "next-intl";

import type { CategoryCount } from "@/lib/report";
import type { ReportCategory } from "@/lib/risk";
import { cn } from "@/lib/utils";

/**
 * This gives each category the color of its bar: red for a real problem, orange
 * for spam and green for safe. The class names are written out in full because
 * Tailwind only creates the classes it finds written in full in the source
 * code.
 */
const BAR_CLASSES: Record<ReportCategory, string> = {
  scam: "bg-bar-negative",
  fake_bank: "bg-bar-negative",
  lottery: "bg-bar-negative",
  harassment: "bg-bar-negative",
  spam: "bg-bar-spam",
  safe: "bg-bar-safe",
};

/**
 * This shows how many reports chose each category, as one row per category with
 * its name, a bar and the count. A bar's length is the category's share of all
 * reports, so with 12 reports a category chosen 6 times fills half the row. The
 * name and the count say the same thing in text, so nobody has to read the
 * colors or compare the bars, and screen readers skip the bars.
 */
export function CategoryBreakdown({
  categories,
}: Readonly<{ categories: readonly CategoryCount[] }>) {
  const t = useTranslations("Category");
  const total = categories.reduce((sum, { count }) => sum + count, 0);

  return (
    <ul className="flex flex-col gap-2">
      {categories.map(({ category, count }) => (
        <li key={category} className="flex items-center gap-3 text-ui text-ink">
          <span className="w-32 shrink-0">{t(category)}</span>
          <span
            className="h-2 flex-1 overflow-hidden rounded-full bg-canvas"
            aria-hidden="true"
          >
            <span
              className={cn("block h-full rounded-full", BAR_CLASSES[category])}
              style={{ width: `${(count / total) * 100}%` }}
            />
          </span>
          <span className="w-8 shrink-0 text-right tabular-nums">{count}</span>
        </li>
      ))}
    </ul>
  );
}
