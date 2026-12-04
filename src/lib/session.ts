import { io } from "next/cache";

import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

/**
 * This tells whether the visitor is signed in. It checks that the login session
 * in the cookies really came from Supabase, because anyone can write a cookie
 * themselves. A preview has no database, so there nobody is signed in. The check
 * compares the session with the current time, so it has to wait for a real
 * visit. Next.js prepares parts of pages in advance and reports an error if
 * they depend on the time.
 */
export async function isSignedIn(): Promise<boolean> {
  if (!isSupabaseConfigured()) {
    return false;
  }

  await io();

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();

  return data !== null;
}
