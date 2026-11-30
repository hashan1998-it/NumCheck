import { createBrowserClient } from "@supabase/ssr";

import { getSupabaseEnv } from "./env";

/**
 * This creates a Supabase client for code that runs in the browser, such as
 * Client Components. It reads the user's login session from the browser's
 * cookies, so database requests are made as the logged-in user.
 */
export function createClient() {
  const { url, publishableKey } = getSupabaseEnv();
  return createBrowserClient(url, publishableKey);
}
