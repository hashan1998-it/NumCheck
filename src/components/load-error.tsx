"use client";

import { CircleAlert } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";

/**
 * This is shown in place of reports that could not be loaded, for example
 * because the database did not answer. It says plainly what is missing and lets
 * the visitor try again, because an empty space would look as if nobody had
 * reported anything.
 */
export function LoadError({
  text,
  onRetry,
}: Readonly<{ text: string; onRetry: () => void }>) {
  const t = useTranslations("LoadError");

  return (
    <div className="flex flex-col items-start gap-4 rounded-lg border border-hairline bg-surface p-4">
      <p className="flex items-center gap-2 text-body text-ink">
        <CircleAlert
          className="size-4 shrink-0"
          strokeWidth={1.5}
          aria-hidden="true"
        />
        {text}
      </p>
      <Button variant="outline" onClick={onRetry}>
        {t("retry")}
      </Button>
    </div>
  );
}
