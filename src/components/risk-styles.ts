import {
  CircleDashed,
  OctagonAlert,
  Scale,
  ShieldCheck,
  TriangleAlert,
  type LucideIcon,
} from "lucide-react";

import type { RiskLevel } from "@/lib/risk";

/**
 * This is how one risk level looks: its icon, the classes for a badge, the
 * classes for a banner card and the class for the banner's title. Every
 * component that shows a risk level reads from here, so a badge on the feed
 * and the banner on a number page can never drift apart in color or icon.
 */
export type RiskStyle = {
  readonly icon: LucideIcon;
  readonly badge: string;
  readonly banner: string;
  readonly title: string;
};

/**
 * This gives each risk level its icon and colors. Gray means unverified,
 * green low, amber medium, red high and violet disputed, and each level also
 * has its own icon, so the level can be told apart without seeing color. The
 * class names are written out in full because Tailwind only creates the
 * classes it finds written in full in the source code, and TypeScript
 * requires an entry for every level, so a level added later cannot be left
 * without a look.
 */
export const RISK_STYLES: Record<RiskLevel, RiskStyle> = {
  unverified: {
    icon: CircleDashed,
    badge: "bg-risk-unverified-surface text-risk-unverified-text",
    banner: "border-risk-unverified-solid bg-risk-unverified-surface",
    title: "text-risk-unverified-text",
  },
  low: {
    icon: ShieldCheck,
    badge: "bg-risk-low-surface text-risk-low-text",
    banner: "border-risk-low-solid bg-risk-low-surface",
    title: "text-risk-low-text",
  },
  medium: {
    icon: TriangleAlert,
    badge: "bg-risk-medium-surface text-risk-medium-text",
    banner: "border-risk-medium-solid bg-risk-medium-surface",
    title: "text-risk-medium-text",
  },
  high: {
    icon: OctagonAlert,
    badge: "bg-risk-high-surface text-risk-high-text",
    banner: "border-risk-high-solid bg-risk-high-surface",
    title: "text-risk-high-text",
  },
  disputed: {
    icon: Scale,
    badge: "bg-risk-disputed-surface text-risk-disputed-text",
    banner: "border-risk-disputed-solid bg-risk-disputed-surface",
    title: "text-risk-disputed-text",
  },
};
