import Link from "next/link";
import { useTranslations } from "next-intl";

/**
 * These are the links in the footer, each with the key of its label in the
 * messages and the page it leads to. They point to the pages that explain the
 * rules of the site: its terms, how personal data is handled, how to write a
 * fair report and how to reach the people who run it.
 */
const FOOTER_LINKS = [
  { key: "terms", href: "/terms" },
  { key: "privacy", href: "/privacy" },
  { key: "guidelines", href: "/guidelines" },
  { key: "contact", href: "/contact" },
] as const;

/**
 * This is the footer at the bottom of every page, with the links to the
 * site's rules and a one line disclaimer saying that reports are the opinions
 * of users and that NumCheck does not check them. The disclaimer is on every
 * page because any page can show reports about someone's number, and a
 * visitor should never take a report for a proven fact.
 */
export function SiteFooter() {
  const t = useTranslations("SiteFooter");

  return (
    <footer className="border-t border-hairline bg-surface">
      <div className="mx-auto flex w-full max-w-260 flex-col gap-2 px-4 py-6">
        <nav aria-label={t("label")}>
          <ul className="flex flex-wrap gap-x-4">
            {FOOTER_LINKS.map(({ key, href }) => (
              <li key={key}>
                <Link
                  href={href}
                  className="flex h-11 items-center rounded-md text-ui text-ink-secondary transition-colors duration-fast ease-standard hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring focus-visible:outline-solid"
                >
                  {t(key)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <p className="text-body text-ink-secondary">{t("disclaimer")}</p>
      </div>
    </footer>
  );
}
