"use client";

import { useTranslations } from "next-intl";

import { LoadError } from "@/components/load-error";

/**
 * This is shown when a number's reports could not be loaded, for example
 * because the database did not answer. It says so plainly and lets the visitor
 * try again, instead of showing an empty page that looks as if nobody had
 * reported the number.
 */
export default function NumberError({
  retry,
}: Readonly<{ retry: () => void }>) {
  const t = useTranslations("NumberError");

  return (
    <main className="mx-auto flex w-full max-w-260 flex-1 flex-col px-4 py-6">
      <LoadError text={t("text")} onRetry={retry} />
    </main>
  );
}
