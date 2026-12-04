import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";

import { toLoginPath, toReturnPath } from "@/lib/return-path";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

/**
 * This is where people arrive when they come back from Google. The address
 * holds a code that works only once, and Supabase exchanges it for the login
 * session, which is saved in cookies. Then they return to the page they came
 * from. If there is no code, for example because they cancelled, or the code is
 * not accepted, they go back to the login page so they can try again.
 */
export async function GET(request: NextRequest): Promise<never> {
  const { searchParams } = request.nextUrl;
  const returnPath = toReturnPath(searchParams.get("next"));
  const code = searchParams.get("code");

  if (code && isSupabaseConfigured()) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      redirect(returnPath);
    }
  }

  redirect(toLoginPath(returnPath, "unfinished"));
}
