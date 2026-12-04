import { Suspense } from "react";
import type { Metadata } from "next";
import { CircleAlert } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { redirect } from "next/navigation";

import { signInWithGoogle } from "@/actions/auth";
import { SubmitButton } from "@/components/submit-button";
import { toReturnPath } from "@/lib/return-path";
import { isSignedIn } from "@/lib/session";

/**
 * This sets the title of the login page that the browser shows, so people can
 * find the right tab when they have several pages open.
 */
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Login");

  return { title: t("metaTitle") };
}

/**
 * This is the login page. It says what an account is for and that nobody will
 * see who they are, because people who report a scammer may worry about being
 * found. The form depends on the address, which is only known when someone
 * opens the page, so it loads on its own and the rest shows at once.
 */
export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const t = await getTranslations("Login");

  return (
    <main className="flex flex-1 flex-col items-center justify-center px-4 py-10">
      <div className="flex w-full max-w-100 flex-col gap-6 rounded-lg border border-hairline bg-surface p-6">
        <div className="flex flex-col gap-2">
          <h1 className="text-heading-lg text-ink">{t("title")}</h1>
          <p className="text-body text-ink-secondary">{t("text")}</p>
        </div>
        <Suspense fallback={<div className="h-11" />}>
          <LoginForm searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}

/**
 * This is the form with the Google button. It passes on the page the visitor
 * came from, so they return there afterwards. If an earlier try failed it says
 * so, because otherwise they would land back here without knowing why. Someone
 * who is already signed in has nothing to do here and goes straight back.
 */
async function LoginForm({
  searchParams,
}: Pick<PageProps<"/login">, "searchParams">) {
  const t = await getTranslations("Login");
  const { next, error } = await searchParams;
  const returnPath = toReturnPath(next);

  if (await isSignedIn()) {
    redirect(returnPath);
  }

  return (
    <form action={signInWithGoogle} className="flex flex-col gap-3">
      <input type="hidden" name="next" value={returnPath} />
      {(error === "unavailable" || error === "unfinished") && (
        <p
          role="alert"
          className="flex items-center gap-2 text-body text-risk-high-text"
        >
          <CircleAlert
            className="size-4 shrink-0"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          {t(`errors.${error}`)}
        </p>
      )}
      <SubmitButton pendingText={t("pending")} className="w-full">
        {t("google")}
      </SubmitButton>
    </form>
  );
}
