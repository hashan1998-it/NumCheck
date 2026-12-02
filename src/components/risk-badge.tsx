import { useTranslations } from "next-intl";

import { RISK_STYLES } from "@/components/risk-styles";
import type { RiskLevel } from "@/lib/risk";
import { cn } from "@/lib/utils";

/**
 * This shows a risk level as a small pill with an icon, a text label such as
 * "High risk" and the level's color. The label is always shown, because a
 * level shown by color alone cannot be read by people who do not see that
 * color, and the icon gives a second sign that does not depend on color
 * either. It is used wherever a number appears in a list, such as the feed.
 */
export function RiskBadge({
  level,
  className,
}: Readonly<{ level: RiskLevel; className?: string }>) {
  const t = useTranslations("Risk");
  const { icon: Icon, badge } = RISK_STYLES[level];

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-2 rounded-full px-2.5 py-1 text-ui",
        badge,
        className,
      )}
    >
      <Icon className="size-4" strokeWidth={1.5} aria-hidden="true" />
      {t(level)}
    </span>
  );
}
