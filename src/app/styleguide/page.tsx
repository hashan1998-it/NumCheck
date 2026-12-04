import type { Metadata } from "next";
import { Flag } from "lucide-react";

import { CategoryBreakdown } from "@/components/category-breakdown";
import { NumberCard } from "@/components/number-card";
import { OwnerResponse } from "@/components/owner-response";
import { PhoneNumber } from "@/components/phone-number";
import { ReportCard } from "@/components/report-card";
import { RiskBadge } from "@/components/risk-badge";
import { RiskBanner } from "@/components/risk-banner";
import { SearchPill } from "@/components/search-pill";
import { TallyPill } from "@/components/tally-pill";
import { Button } from "@/components/ui/button";
import type { CategoryCount } from "@/lib/report";
import type { RiskLevel } from "@/lib/risk";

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
  topCategory?: CategoryCount;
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
 * This is a fixed moment used as the current time for the sample number
 * card. A fixed time keeps the page the same on every visit and lets it be
 * built ahead of time, which reading the real clock on the server would
 * prevent.
 */
const SAMPLE_NOW = new Date("2026-12-01T10:00:00Z");

/**
 * These are the text size tokens for normal text, each with a sample text, so
 * the sizes can be checked side by side in both themes. The two number sizes
 * are shown separately with the real phone number component.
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
  { token: "caption", className: "text-caption", sample: "5 minutes ago" },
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
 * This page shows every shared component and design token in one place, so a
 * design change can be checked in both themes with the theme button in the
 * nav bar. It is only needed until the home feed and the number page show
 * all of these components with real data, and it is removed then.
 */
export default function StyleguidePage() {
  return (
    <main className="mx-auto flex w-full max-w-260 flex-col gap-10 px-4 py-10">
      <header className="flex flex-col gap-1">
        <h1 className="text-heading-lg text-ink">Styleguide</h1>
        <p className="text-body text-ink-secondary">
          Temporary page for checking the components and DESIGN.md tokens. Use
          the theme button in the nav bar to switch themes. Removed in T-033.
        </p>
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
        <SearchPill />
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

      <Section title="Category breakdown">
        <div className="rounded-lg border border-hairline bg-surface p-4">
          <CategoryBreakdown
            categories={[
              { category: "scam", count: 8 },
              { category: "fake_bank", count: 3 },
              { category: "spam", count: 2 },
              { category: "safe", count: 1 },
            ]}
          />
        </div>
      </Section>

      <Section title="Owner response">
        <OwnerResponse text="I have had this number only since last month. I do not make calls about parcels." />
      </Section>

      <Section title="Report card">
        <ReportCard
          category="fake_bank"
          channel="call"
          description="Said my bank account was locked and asked for the code the bank sent."
          createdAt={new Date(SAMPLE_NOW.getTime() - 2 * 24 * 60 * 60 * 1000)}
          now={SAMPLE_NOW}
        />
      </Section>

      <Section title="Number card">
        <div className="w-full max-w-140">
          <NumberCard
            e164="+94700000009"
            level="high"
            problems={11}
            safe={2}
            latest={{
              category: "fake_bank",
              channel: "call",
              description:
                "Said my bank account was locked and asked for the code the bank sent.",
              createdAt: new Date(SAMPLE_NOW.getTime() - 5 * 60 * 1000),
            }}
            now={SAMPLE_NOW}
          />
        </div>
      </Section>

      <Section title="Phone numbers">
        <div className="flex flex-col gap-2 rounded-lg border border-hairline bg-surface p-4">
          <PhoneNumber e164="+94700000001" size="number-xl" />
          <PhoneNumber e164="+94700000001" />
        </div>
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
