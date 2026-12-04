/**
 * This is who may open a page: everyone, only people who are signed in, or only
 * admins.
 */
export type PageAccess = "everyone" | "signed-in" | "admin";

/**
 * This tells who may open the page at the given path. Reporting a number and
 * managing an account need a signed-in user, and everything under the admin
 * address is for admins only. It goes by the address alone, so a new admin page
 * is covered as soon as it exists.
 */
export function getPageAccess(pathname: string): PageAccess {
  if (/^\/admin(\/|$)/.test(pathname)) {
    return "admin";
  }

  if (/^\/(account|number\/[^/]+\/report)(\/|$)/.test(pathname)) {
    return "signed-in";
  }

  return "everyone";
}
