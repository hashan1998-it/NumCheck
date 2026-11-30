import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

import { getSupabaseEnv } from "./env";

/**
 * This creates a Supabase client for code that runs on the server, such as
 * Server Components and Server Actions. It reads and writes the user's login
 * session through Next.js cookies, so database requests are made as the
 * logged-in user. Only Server Actions and route handlers are allowed to set
 * cookies, so writing a cookie from a Server Component throws an error. That
 * error is ignored so the page still renders.
 */
export async function createClient() {
  const { url, publishableKey } = getSupabaseEnv();
  const cookieStore = await cookies();

  return createServerClient(url, publishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          return;
        }
      },
    },
  });
}
