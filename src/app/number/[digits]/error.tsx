"use client";

import { CircleAlert } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";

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
      <div className="flex flex-col items-start gap-4 rounded-lg border border-hairline bg-surface p-4">
        <p className="flex items-center gap-2 text-body text-ink">
          <CircleAlert
            className="size-4 shrink-0"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          {t("text")}
        </p>
        <Button variant="outline" onClick={retry}>
          {t("retry")}
        </Button>
      </div>
    </main>
  );
}
