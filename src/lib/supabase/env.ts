/**
 * This reads the Supabase URL and publishable key from the environment
 * variables. If either one is missing, it stops with an error that explains how
 * to set them up. Without this check the Supabase client would fail later with
 * an unclear network error that is hard to trace back to a missing variable.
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
