"use client";

import { usePathname } from "next/navigation";

import { SearchPill } from "@/components/search-pill";

/**
 * This matches the address of a number page. The digits of a stored number
 * start with a country code, which never begins with 0, so an address such as
 * `/number/0771234567` does not match. That address shows a page with its own
 * search box, and a second one in the nav bar would only be confusing.
 */
const NUMBER_PAGE = /^\/number\/[1-9]\d*(\/|$)/;

/**
 * This shows the search box in the nav bar on number pages, so someone who has
 * looked up one number can check the next one without going back to the home
 * page. On phones it gets its own row, because the nav bar has no room beside
 * the buttons. The box starts fresh on every page, because the nav bar stays in
 * place between pages and would otherwise keep showing the error of an earlier
 * search.
 */
export function HeaderSearch() {
  const pathname = usePathname();

  if (!NUMBER_PAGE.test(pathname)) {
    return null;
  }

  return (
    <div className="order-last w-full md:order-none md:w-auto md:flex-1">
      <SearchPill key={pathname} compact />
    </div>
  );
}
