"use client";

import type { ComponentProps } from "react";
import { LoaderCircle } from "lucide-react";
import { useFormStatus } from "react-dom";

import { Button } from "@/components/ui/button";

/**
 * This is a button that sends the form it is in. The server can take a moment
 * to answer, so once the button is pressed it shows the pending text and cannot
 * be pressed again until the form is done.
 */
export function SubmitButton({
  pendingText,
  children,
  ...props
}: ComponentProps<typeof Button> & { pendingText: string }) {
  const { pending } = useFormStatus();

  return (
    <Button type="submit" disabled={pending} {...props}>
      {pending && (
        <LoaderCircle
          className="animate-spin"
          strokeWidth={1.5}
          aria-hidden="true"
        />
      )}
      {pending ? pendingText : children}
    </Button>
  );
}
