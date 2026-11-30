/**
 * Reads the Supabase URL and publishable key, and throws with setup steps
 * if either is missing. Without this check the Supabase client would fail
 * later with an unclear network error far from the real cause.
 */
export function getSupabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !publishableKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY. Copy .env.example to .env.local and fill in the values from `npm run db:status`.",
    );
  }

  return { url, publishableKey };
}
