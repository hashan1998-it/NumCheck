import type messages from "../messages/en.json";

/**
 * Gives next-intl the shape of `messages/en.json`, so `t("Home.title")` is
 * checked by TypeScript and a missing or misspelled key is a compile error.
 */
declare module "next-intl" {
  interface AppConfig {
    Locale: "en";
    Messages: typeof messages;
  }
}
