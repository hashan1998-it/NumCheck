"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";

/**
 * Switches light and dark themes by adding the `dark` class to `<html>`,
 * which the design tokens read. Follows the system theme by default.
 * `disableTransitionOnChange` stops every color from animating at once
 * when the theme changes.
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
