import { Suspense } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { AccountButton } from "@/components/account-button";
import { HeaderSearch } from "@/components/header-search";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";

/**
 * This is the nav bar at the top of every page: the NumCheck name on the left,
 * which leads back to the home page, a search box in the middle on number
 * pages, and the theme button and the sign in or sign out button on the right.
 * It is a white bar with a thin line below it, so it is separated from the gray
 * page without a shadow. Until the server knows whether the visitor is signed
 * in, an invisible button keeps the place free, so the bar does not jump and
 * nobody sees the wrong button first.
 */
export function SiteHeader() {
  const t = useTranslations("SiteHeader");

  return (
    <header className="border-b border-hairline bg-surface">
      <div className="mx-auto flex min-h-16 w-full max-w-260 items-center justify-between gap-4 px-4">
        <Link
          href="/"
          aria-label={t("home")}
          className="flex h-11 items-center rounded-md text-heading text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring focus-visible:outline-solid"
        >
          NumCheck
        </Link>
        <Suspense>
          <HeaderSearch />
        </Suspense>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Suspense
            fallback={
              <Button variant="outline" className="invisible">
                {t("signIn")}
              </Button>
            }
          >
            <AccountButton />
          </Suspense>
        </div>
      </div>
    </header>
  );
}
