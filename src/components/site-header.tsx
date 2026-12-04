import { Suspense } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { HeaderSearch } from "@/components/header-search";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";

/**
 * This is the nav bar at the top of every page: the NumCheck name on the left,
 * which leads back to the home page, a search box in the middle on number
 * pages, and the theme button and the sign in button on the right. It is a
 * white bar with a thin line below it, so it is separated from the gray page
 * without a shadow. The sign in button leads to the login page; once people can
 * sign in, a menu for the signed in user will take its place. On phones an
 * empty row holds the place of the search box until it appears, so the page
 * does not jump down.
 */
export function SiteHeader() {
  const t = useTranslations("SiteHeader");

  return (
    <header className="border-b border-hairline bg-surface">
      <div className="mx-auto flex min-h-16 w-full max-w-260 flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-2">
        <Link
          href="/"
          aria-label={t("home")}
          className="flex h-11 items-center rounded-md text-heading text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring focus-visible:outline-solid"
        >
          NumCheck
        </Link>
        <Suspense
          fallback={<div className="order-last h-12 w-full md:hidden" />}
        >
          <HeaderSearch />
        </Suspense>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Button asChild variant="outline">
            <Link href="/login">{t("signIn")}</Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
