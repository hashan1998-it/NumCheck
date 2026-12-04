/**
 * This is a made-up website address that stands in for this site while a return
 * address is checked. The check only asks whether the address stays on the same
 * site, so it works the same in development and in production without knowing
 * the real address.
 */
const THIS_SITE = "http://numcheck.invalid";

/**
 * This turns the return address from a login link into a path that is safe to
 * open after someone signs in. The address is part of the link, so anyone can
 * change it, and without this check a link to the real login page could send
 * people on to a scam website. Anything that is not a path on this site becomes
 * the home page. The address is read the same way a browser reads it, because
 * some addresses start like a path and still lead to another website.
 */
export function toReturnPath(value: unknown): string {
  if (typeof value !== "string" || !value.startsWith("/")) {
    return "/";
  }

  const url = URL.parse(value, THIS_SITE);

  if (url?.origin !== THIS_SITE || url.pathname.startsWith("//")) {
    return "/";
  }

  return url.pathname + url.search;
}

/**
 * This is why someone is back on the login page without being signed in. Either
 * sign-in could not start at all, or it started and did not finish, for example
 * because they cancelled it at Google. The login page needs to know which one,
 * because trying again only helps in the second case.
 */
export type LoginError = "unavailable" | "unfinished";

/**
 * This makes the address of the login page for someone who should come back to
 * the given path after they sign in, with the reason if an earlier try failed.
 * Every link to the login page is made here, so they all pass the path along in
 * the same way.
 */
export function toLoginPath(returnPath: string, error?: LoginError): string {
  const params = new URLSearchParams({ next: returnPath });

  if (error) {
    params.set("error", error);
  }

  return `/login?${params}`;
}
