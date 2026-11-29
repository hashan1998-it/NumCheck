import { createCn } from "cn/config";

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
