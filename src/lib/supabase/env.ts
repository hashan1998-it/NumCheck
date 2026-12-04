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

/**
 * This tells whether the environment variables for Supabase are set. Preview
 * deployments do not have them on purpose, so they can never write to the real
 * database. Code that deals with sign-in asks this first, so a preview treats
 * everyone as signed out instead of failing.
 */
export function isSupabaseConfigured() {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  );
}
