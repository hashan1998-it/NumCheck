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
