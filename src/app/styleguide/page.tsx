import type { Metadata } from "next";
import { Flag, Phone } from "lucide-react";

import { RiskBadge } from "@/components/risk-badge";
import { RiskBanner, type TopCategory } from "@/components/risk-banner";
import { TallyPill } from "@/components/tally-pill";
import { Button } from "@/components/ui/button";
import type { RiskLevel } from "@/lib/risk";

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
 * These are sample banners for all five risk levels, with report counts that
 * fit each level, so every banner can be checked in both themes. The counts
 * are made up and only need to look realistic.
 */
const bannerExamples: readonly {
  level: RiskLevel;
  reportCount: number;
  topCategory?: TopCategory;
}[] = [
  { level: "unverified", reportCount: 2 },
  { level: "low", reportCount: 9, topCategory: { category: "safe", count: 8 } },
  {
    level: "medium",
    reportCount: 4,
    topCategory: { category: "spam", count: 2 },
  },
  {
    level: "high",
    reportCount: 12,
    topCategory: { category: "scam", count: 8 },
  },
  { level: "disputed", reportCount: 12 },
];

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
 * This page shows every component and design token in both themes, so design
 * changes can be checked before the real pages exist. It will be removed once
 * the real pages are built.
 */
export default function StyleguidePage() {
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
          {bannerExamples.map(({ level }) => (
            <RiskBadge key={level} level={level} />
          ))}
        </div>
      </Section>

      <Section title="Risk banners">
        <div className="flex flex-col gap-3">
          {bannerExamples.map((example) => (
            <RiskBanner key={example.level} {...example} />
          ))}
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
            <RiskBadge level="high" />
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
