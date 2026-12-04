"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { toLoginPath, toReturnPath } from "@/lib/return-path";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

/**
 * This runs when someone chooses to sign in with Google, and sends them to
 * Google through Supabase. The page they came from goes along in the address
 * they will come back to, because nothing else remembers it while they are
 * away. It also works before the page's scripts have loaded, so it does not
 * fail on a slow connection.
 */
export async function signInWithGoogle(formData: FormData): Promise<void> {
  const returnPath = toReturnPath(formData.get("next"));
  const origin = (await headers()).get("origin");

  if (!origin || !isSupabaseConfigured()) {
    redirect(toLoginPath(returnPath, "unavailable"));
  }

  const callback = new URL("/auth/callback", origin);
  callback.searchParams.set("next", returnPath);

  const supabase = await createClient();
  const { data } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: callback.href },
  });

  redirect(data.url ?? toLoginPath(returnPath, "unavailable"));
}

/**
 * This signs the visitor out in the browser they are using. Their other devices
 * stay signed in, because someone who signs out on a shared computer does not
 * expect to be signed out on their own phone as well.
 */
export async function signOut(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut({ scope: "local" });
}
