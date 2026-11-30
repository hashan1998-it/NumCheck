import { getRequestConfig } from "next-intl/server";

import messages from "../../messages/en.json";

/**
 * Tells next-intl which language and messages each request uses. v1 is
 * English only, so every request gets `en` and `messages/en.json`.
 */
export default getRequestConfig(async () => ({
  locale: "en",
  messages,
}));
