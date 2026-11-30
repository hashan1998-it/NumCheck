"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";

/**
 * This switches the app between the light and dark theme by adding the `dark`
 * class to the `<html>` element, which the design tokens use to pick their
 * colors. It follows the theme of the user's device until they choose one. It
 * turns off animations while the theme changes, because otherwise every color
 * on the page would fade at the same moment.
 */
export function ThemeProvider({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      {children}
    </NextThemesProvider>
  );
}
