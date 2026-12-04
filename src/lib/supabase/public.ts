import { createClient } from "@supabase/supabase-js";

import type { Database } from "@/types/database";

import { getSupabaseEnv } from "./env";

/**
 * This creates a Supabase client for pages that are the same for everyone. It
 * never uses the visitor's login, so the database answers every request as if
 * it came from someone who is not signed in. With the login, a reporter would
 * see their own held report on the public page, and it would count towards the
 * number's risk level for them alone.
 */
export function createPublicClient() {
  const { url, publishableKey } = getSupabaseEnv();

  return createClient<Database>(url, publishableKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
