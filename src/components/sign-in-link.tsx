"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { toLoginPath } from "@/lib/return-path";

/**
 * This is the sign in button in the nav bar. It tells the login page which page
 * the visitor is on, so they return to it after they sign in. The login page
 * itself does not show it, because there it would lead nowhere new.
 */
export function SignInLink() {
  const t = useTranslations("SiteHeader");
  const pathname = usePathname();
  const query = useSearchParams().toString();

  if (pathname === "/login") {
    return null;
  }

  return (
    <Button asChild variant="outline">
      <Link href={toLoginPath(query ? `${pathname}?${query}` : pathname)}>
        {t("signIn")}
      </Link>
    </Button>
  );
}
