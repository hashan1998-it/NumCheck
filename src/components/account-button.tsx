import { getTranslations } from "next-intl/server";

import { signOut } from "@/actions/auth";
import { SignInLink } from "@/components/sign-in-link";
import { SubmitButton } from "@/components/submit-button";
import { isSignedIn } from "@/lib/session";

/**
 * This is the button at the right end of the nav bar: "Sign out" for someone
 * who is signed in, and "Sign in" for everyone else. It reads the visitor's
 * cookies, so it has to load on its own and not hold up the rest of the page.
 */
export async function AccountButton() {
  if (!(await isSignedIn())) {
    return <SignInLink />;
  }

  const t = await getTranslations("SiteHeader");

  return (
    <form action={signOut}>
      <SubmitButton variant="outline-neutral" pendingText={t("signingOut")}>
        {t("signOut")}
      </SubmitButton>
    </form>
  );
}
