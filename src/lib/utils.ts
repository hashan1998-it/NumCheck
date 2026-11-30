import { createCn } from "cn/config";

/**
 * Joins class names and drops conflicting Tailwind classes, so
 * `cn("px-2", "px-4")` gives `"px-4"`. Use this one, not shadcn's default:
 * it knows the custom type tokens (`text-body`, `text-caption`, …) are font
 * sizes, so `cn("text-ui", "text-on-primary")` keeps both instead of
 * dropping the size as if it were a second text color.
 */
export const cn = createCn({
  extend: {
    classGroups: {
      "font-size": [
        {
          text: [
            "display",
            "heading-lg",
            "heading",
            "lead",
            "body",
            "ui",
            "caption",
            "number-xl",
            "number",
          ],
        },
      ],
    },
  },
});
