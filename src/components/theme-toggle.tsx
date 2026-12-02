"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import { useTranslations } from "next-intl";
import { useTheme } from "next-themes";

import { Button } from "@/components/ui/button";

/**
 * This is an empty subscription for `useSyncExternalStore`. Nothing ever
 * changes here, because the hook is only used to tell whether the code is
 * running on the server or in the browser.
 */
function subscribe() {
  return () => {};
}

/**
 * This is the button in the nav bar that switches between the light and the
 * dark theme. Until someone presses it, the site follows the theme of their
 * device. The icon is chosen with CSS from the `dark` class on the page, a
 * moon in light mode and a sun in dark mode, so it is right from the first
 * paint even though the server does not know the chosen theme. The button
 * says whether dark mode is on with `aria-pressed`, and that value is only
 * filled in once the page runs in the browser, because doing it on the
 * server would make the HTML from the server and the browser differ and
 * React would warn about it.
 */
export function ThemeToggle() {
  const t = useTranslations("SiteHeader");
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const dark = mounted && resolvedTheme === "dark";

  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={t("darkTheme")}
      aria-pressed={dark}
      onClick={() => setTheme(dark ? "light" : "dark")}
    >
      <Moon className="dark:hidden" strokeWidth={1.5} aria-hidden="true" />
      <Sun className="hidden dark:block" strokeWidth={1.5} aria-hidden="true" />
    </Button>
  );
}
