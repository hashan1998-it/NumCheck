import { getRequestConfig } from "next-intl/server";

import messages from "../../messages/en.json";

/**
 * This tells next-intl which language and which messages to use for each
 * request. The first version of the app is English only, so every request gets
 * English and the messages from `messages/en.json`.
 */
export default getRequestConfig(async () => ({
  locale: "en",
  messages,
}));
