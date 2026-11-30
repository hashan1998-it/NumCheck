import { createCn } from "cn/config";

/**
 * This joins Tailwind class names and removes the ones that conflict, so
 * `cn("px-2", "px-4")` gives `"px-4"`. Use this one and not the default from
 * shadcn, because this one knows that the custom type tokens such as
 * `text-body` and `text-caption` are font sizes. The default would think
 * `text-ui` and `text-on-primary` are two text colors and drop one of them.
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
