"use client";

import { useActionState, useId } from "react";
import { CircleAlert, LoaderCircle, Phone } from "lucide-react";
import { useTranslations } from "next-intl";

import { searchNumber } from "@/actions/search";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * This is the search box for checking a phone number. A valid number opens its
 * number page. For anything else the box keeps the typed text and shows below
 * it what is wrong, so the visitor can fix one digit instead of starting again.
 * The message is linked to the input and announced when it appears, so people
 * who use a screen reader learn about the mistake too. The compact form fits in
 * the nav bar, where on larger screens the message floats over the page instead
 * of making the bar taller. On phones the bar grows, because a floating message
 * would cover the number that the page is about.
 */
export function SearchPill({
  compact = false,
}: Readonly<{ compact?: boolean }>) {
  const t = useTranslations("Search");
  const id = useId();
  const [state, formAction, pending] = useActionState(searchNumber, {
    error: null,
    value: "",
  });
  const inputId = `${id}-input`;
  const errorId = `${id}-error`;

  return (
    <form
      action={formAction}
      role="search"
      className={cn(
        "relative flex w-full max-w-140 flex-col gap-2",
        compact && "md:max-w-80",
      )}
    >
      <div
        className={cn(
          "flex items-center gap-2 rounded-full border border-hairline-strong bg-surface pl-4 has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-focus-ring has-[input:focus-visible]:outline-solid",
          compact ? "h-12 pr-0.5" : "h-13 pr-1",
        )}
      >
        <Phone
          className="size-4.5 shrink-0 text-ink-secondary"
          strokeWidth={1.5}
          aria-hidden="true"
        />
        <label htmlFor={inputId} className="sr-only">
          {t("label")}
        </label>
        <input
          id={inputId}
          name="number"
          type="tel"
          autoComplete="off"
          defaultValue={state.value}
          placeholder={t("placeholder")}
          aria-invalid={state.error !== null}
          aria-describedby={state.error ? errorId : undefined}
          className="min-w-0 flex-1 bg-transparent font-mono text-number text-ink outline-hidden placeholder:font-sans placeholder:text-body placeholder:text-ink-secondary"
        />
        <Button type="submit" disabled={pending}>
          {pending && (
            <LoaderCircle
              className="animate-spin"
              strokeWidth={1.5}
              aria-hidden="true"
            />
          )}
          {pending ? t("pending") : t("submit")}
        </Button>
      </div>
      {state.error && (
        <p
          id={errorId}
          role="alert"
          className={cn(
            "flex items-center gap-2 px-4 text-body text-risk-high-text",
            compact &&
              "md:absolute md:top-full md:z-10 md:mt-2 md:rounded-md md:border md:border-hairline md:bg-surface md:py-2",
          )}
        >
          <CircleAlert
            className="size-4 shrink-0"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          {t(`errors.${state.error}`)}
        </p>
      )}
    </form>
  );
}
