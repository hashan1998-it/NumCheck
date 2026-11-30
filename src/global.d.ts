import type messages from "../messages/en.json";

/**
 * This tells next-intl what `messages/en.json` contains. TypeScript can then
 * check every message key, so a call like `t("Home.title")` with a missing or
 * misspelled key is a compile error instead of empty text on the page.
 */
declare module "next-intl" {
  interface AppConfig {
    Locale: "en";
    Messages: typeof messages;
  }
}
