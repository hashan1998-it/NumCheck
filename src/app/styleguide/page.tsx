import type { Metadata } from "next";
import {
  Check,
  CircleDashed,
  Flag,
  OctagonAlert,
  Phone,
  Scale,
  ShieldCheck,
  TriangleAlert,
} from "lucide-react";

import { Button } from "@/components/ui/button";

import { ThemeSwitch } from "./theme-switch";

/**
 * This gives the style guide page its title and tells search engines not to
 * list it. The page is only used to check the design tokens and is not part of
 * the product.
 */
export const metadata: Metadata = {
  title: "Styleguide",
  robots: { index: false },
};

/**
 * These are the five risk levels with their icon, label, summary and color
 * classes, so the page can show each level's badge and banner. The class names
 * are written out in full because Tailwind only creates the classes it finds
 * written in full in the source code.
 */
const riskLevels = [
  {
    level: "unverified",
    label: "Unverified",
    icon: CircleDashed,
    badge: "bg-risk-unverified-surface text-risk-unverified-text",
    banner: "border-risk-unverified-solid bg-risk-unverified-surface",
    title: "text-risk-unverified-text",
    summary: "Not enough reports yet to judge this number.",
  },
  {
    level: "low",
    label: "Low risk",
    icon: ShieldCheck,
    badge: "bg-risk-low-surface text-risk-low-text",
    banner: "border-risk-low-solid bg-risk-low-surface",
    title: "text-risk-low-text",
    summary: "9 people reported this number. 8 said Safe.",
  },
  {
    level: "medium",
    label: "Medium risk",
    icon: TriangleAlert,
    badge: "bg-risk-medium-surface text-risk-medium-text",
    banner: "border-risk-medium-solid bg-risk-medium-surface",
    title: "text-risk-medium-text",
    summary: "4 people reported this number. 2 said Spam/marketing.",
  },
  {
    level: "high",
    label: "High risk",
    icon: OctagonAlert,
    badge: "bg-risk-high-surface text-risk-high-text",
    banner: "border-risk-high-solid bg-risk-high-surface",
    title: "text-risk-high-text",
    summary: "12 people reported this number. 8 said Scam.",
  },
  {
    level: "disputed",
    label: "Disputed",
    icon: Scale,
    badge: "bg-risk-disputed-surface text-risk-disputed-text",
    banner: "border-risk-disputed-solid bg-risk-disputed-surface",
    title: "text-risk-disputed-text",
    summary:
      "The owner of this number has disputed these reports. An admin is reviewing them.",
  },
] as const;

/**
 * These are all the text size tokens from the design, each with a sample text,
 * so the sizes can be checked side by side in both themes.
 */
const typeScale = [
  {
    token: "display",
    className: "text-display",
    sample: "Who is calling you?",
  },
  {
    token: "heading-lg",
    className: "text-heading-lg",
    sample: "Reports for this number",
  },
  { token: "heading", className: "text-heading", sample: "Recent reports" },
  {
    token: "lead",
    className: "text-lead",
    sample: "Check a number before you call back.",
  },
  {
    token: "body",
    className: "text-body",
    sample: "Said my bank account was locked and asked for the OTP.",
  },
  { token: "ui", className: "text-ui", sample: "Report this number" },
  { token: "caption", className: "text-caption", sample: "5 min ago" },
  {
    token: "number-xl",
    className: "font-mono text-number-xl",
    sample: "077 123 4567",
  },
  {
    token: "number",
    className: "font-mono text-number",
    sample: "077 123 4567",
  },
] as const;

/**
 * This is one titled section of the style guide page, so every group of
 * examples has the same heading and spacing.
 */
function Section({
  title,
  children,
}: Readonly<{ title: string; children: React.ReactNode }>) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-heading text-ink">{title}</h2>
      {children}
    </section>
  );
}

/**
 * This shows a risk level as a small badge with an icon, a text label and a
 * color. The level is never shown by color alone, so people who cannot tell the
 * colors apart can still read it.
 */
function RiskBadge({
  level,
}: Readonly<{ level: (typeof riskLevels)[number] }>) {
  const Icon = level.icon;
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-2.5 py-1 text-ui ${level.badge}`}
    >
      <Icon className="size-4" aria-hidden="true" />
      {level.label}
    </span>
  );
}

/**
 * This shows how many problem reports and safe reports a number has, side by
 * side. The visible pill only shows icons and numbers, so `aria-label` gives
 * screen readers the full sentence.
 */
function TallyPill({
  problems,
  safe,
}: Readonly<{ problems: number; safe: number }>) {
  return (
    <span
      className="inline-flex items-center rounded-full border border-hairline bg-surface text-ui"
      aria-label={`${problems} problem reports, ${safe} safe reports`}
    >
      <span className="flex items-center gap-1.5 px-3 py-1 text-risk-high-text">
        <TriangleAlert className="size-4" aria-hidden="true" />
        {problems}
      </span>
      <span className="h-4 w-px bg-hairline" aria-hidden="true" />
      <span className="flex items-center gap-1.5 px-3 py-1 text-risk-low-text">
        <Check className="size-4" aria-hidden="true" />
        {safe}
      </span>
    </span>
  );
}

/**
 * This page shows every component and design token in both themes, so design
 * changes can be checked before the real pages exist. It will be removed once
 * the real pages are built.
 */
export default function StyleguidePage() {
  const high = riskLevels[3];

  return (
    <main className="mx-auto flex w-full max-w-260 flex-col gap-10 px-4 py-10">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-heading-lg text-ink">Styleguide</h1>
          <p className="text-body text-ink-secondary">
            Temporary page for checking DESIGN.md tokens. Removed in T-030.
          </p>
        </div>
        <ThemeSwitch />
      </header>

      <Section title="Buttons">
        <div className="flex flex-wrap items-center gap-3">
          <Button>Report this number</Button>
          <Button variant="outline">Sign in</Button>
          <Button variant="outline-neutral">Cancel</Button>
          <Button variant="muted">Not now</Button>
          <Button variant="link">Reporting guidelines</Button>
          <Button variant="ghost" size="icon" aria-label="Flag this report">
            <Flag aria-hidden="true" />
          </Button>
          <Button disabled>Submitting</Button>
        </div>
      </Section>

      <Section title="Search pill">
        <form
          className="flex h-13 w-full max-w-140 items-center gap-2 rounded-full border border-hairline-strong bg-surface pr-1 pl-4"
          role="search"
        >
          <Phone
            className="size-4.5 shrink-0 text-ink-secondary"
            aria-hidden="true"
          />
          <label htmlFor="styleguide-search" className="sr-only">
            Phone number
          </label>
          <input
            id="styleguide-search"
            type="tel"
            placeholder="077 123 4567"
            className="min-w-0 flex-1 bg-transparent font-mono text-number text-ink outline-hidden placeholder:font-sans placeholder:text-body placeholder:text-ink-secondary"
          />
          <Button type="button">Check</Button>
        </form>
      </Section>

      <Section title="Text input">
        <div className="flex w-full max-w-100 flex-col gap-2">
          <label htmlFor="styleguide-email" className="text-ui text-ink">
            Contact email (required)
          </label>
          <input
            id="styleguide-email"
            type="email"
            placeholder="you@example.com"
            className="h-11 rounded-md border border-hairline-strong bg-surface px-3.5 text-body text-ink outline-hidden placeholder:text-ink-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring focus-visible:outline-solid"
          />
        </div>
      </Section>

      <Section title="Risk badges">
        <div className="flex flex-wrap gap-3">
          {riskLevels.map((level) => (
            <RiskBadge key={level.level} level={level} />
          ))}
        </div>
      </Section>

      <Section title="Risk banners">
        <div className="flex flex-col gap-3">
          {riskLevels.map((level) => {
            const Icon = level.icon;
            return (
              <div
                key={level.level}
                className={`flex flex-col gap-1 rounded-lg border-l-4 p-4 ${level.banner}`}
              >
                <p
                  className={`flex items-center gap-2 text-heading-lg ${level.title}`}
                >
                  <Icon className="size-6" aria-hidden="true" />
                  {level.label}
                </p>
                <p className="text-body text-ink">{level.summary}</p>
              </div>
            );
          })}
        </div>
      </Section>

      <Section title="Tally pill">
        <div>
          <TallyPill problems={11} safe={2} />
        </div>
      </Section>

      <Section title="Number card">
        <a
          href="#"
          className="flex w-full max-w-140 flex-col gap-2 rounded-lg border border-hairline bg-surface p-4 transition-colors duration-fast ease-standard hover:border-hairline-strong"
        >
          <span className="flex items-center justify-between gap-3">
            <span className="font-mono text-number text-ink">077 123 4567</span>
            <RiskBadge level={high} />
          </span>
          <span className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-ui text-ink-secondary">
              Fake bank call · Call
            </span>
            <TallyPill problems={11} safe={2} />
          </span>
          <span className="truncate text-body text-ink">
            &ldquo;Said my bank account was locked and asked for the OTP.&rdquo;
          </span>
          <span className="self-end rounded-md bg-canvas px-2 py-0.5 text-caption text-ink-secondary">
            5 min ago
          </span>
        </a>
      </Section>

      <Section title="Type scale">
        <div className="flex flex-col gap-4 rounded-lg border border-hairline bg-surface p-4">
          {typeScale.map(({ token, className, sample }) => (
            <div key={token} className="flex flex-col gap-1">
              <span className="text-caption text-ink-secondary">{token}</span>
              <span className={`text-ink ${className}`}>{sample}</span>
            </div>
          ))}
        </div>
      </Section>
    </main>
  );
}
