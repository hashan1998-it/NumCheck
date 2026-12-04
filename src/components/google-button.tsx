"use client";

import { LoaderCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import { useFormStatus } from "react-dom";

import { Button } from "@/components/ui/button";

/**
 * This is the button that starts signing in with Google. It must be inside the
 * login form. Opening Google can take a moment, so once it is pressed it shows
 * that something is happening and cannot be pressed again.
 */
export function GoogleButton() {
  const t = useTranslations("Login");
  const { pending } = useFormStatus();

  return (
    <Button type="submit" disabled={pending} className="w-full">
      {pending && (
        <LoaderCircle
          className="animate-spin"
          strokeWidth={1.5}
          aria-hidden="true"
        />
      )}
      {pending ? t("pending") : t("google")}
    </Button>
  );
}
