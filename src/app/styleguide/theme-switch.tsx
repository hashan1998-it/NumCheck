"use client";

import { useSyncExternalStore } from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

import { Button } from "@/components/ui/button";

/**
 * These are the three theme choices on the style guide page, each with its
 * label and icon.
 */
const options = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
] as const;

/**
 * This is an empty subscription for `useSyncExternalStore`. Nothing ever
 * changes here, because the hook is only used to tell whether the code is
 * running on the server or in the browser.
 */
function subscribe() {
  return () => {};
}

/**
 * This shows Light, Dark and System buttons on the style guide page. The server
 * does not know which theme the user chose, so no button is shown as selected
 * until the page is running in the browser. Otherwise the HTML from the server
 * and the HTML in the browser would be different, and React would warn about
 * it.
 */
export function ThemeSwitch() {
  const { theme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );

  return (
    <div className="flex gap-2" role="group" aria-label="Theme">
      {options.map(({ value, label, icon: Icon }) => {
        const active = mounted && theme === value;
        return (
          <Button
            key={value}
            variant={active ? "default" : "outline-neutral"}
            aria-pressed={active}
            onClick={() => setTheme(value)}
          >
            <Icon aria-hidden="true" />
            {label}
          </Button>
        );
      })}
    </div>
  );
}
