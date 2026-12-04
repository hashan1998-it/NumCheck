import { formatLocal } from "@/lib/phone";
import { cn } from "@/lib/utils";

/**
 * These are the two sizes a phone number is shown in: `number` for cards and
 * lists, and `number-xl` for the large number at the top of a number page.
 * The class names are written out in full because Tailwind only creates the
 * classes it finds written in full in the source code.
 */
const SIZE_CLASSES = {
  number: "text-number",
  "number-xl": "text-number-xl",
} as const;

/**
 * This shows a stored phone number in the form people read, such as
 * 077 123 4567, in the monospace number font. People compare phone numbers
 * digit by digit, and a monospace font lines the digits up and keeps 0 and O
 * or 1 and l clearly different. Every phone number on screen goes through
 * this component, so none of them can end up in the normal text font by
 * mistake.
 */
export function PhoneNumber({
  e164,
  size = "number",
  className,
}: Readonly<{
  e164: string;
  size?: keyof typeof SIZE_CLASSES;
  className?: string;
}>) {
  return (
    <span className={cn("font-mono text-ink", SIZE_CLASSES[size], className)}>
      {formatLocal(e164)}
    </span>
  );
}
