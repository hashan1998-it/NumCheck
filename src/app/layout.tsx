import type { Metadata } from "next";
import { JetBrains_Mono, Mulish } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import "./globals.css";

import { ThemeProvider } from "@/components/theme-provider";

/**
 * Fonts load through `next/font`, which serves them from this site and
 * reserves their size before they load, so text does not jump on page load.
 * Only the weights DESIGN.md uses are loaded, to keep downloads small.
 */
const mulish = Mulish({
  variable: "--font-mulish",
  subsets: ["latin"],
  weight: ["500", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: "700",
});

/** The page title and description come from `messages/en.json`. */
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Metadata");
  return {
    title: t("title"),
    description: t("description"),
  };
}

/**
 * Wraps every page. `suppressHydrationWarning` is needed because the theme
 * adds the `dark` class to `<html>` in the browser before React loads, which
 * React would otherwise report as a server/browser mismatch.
 */
export default async function RootLayout({ children }: LayoutProps<"/">) {
  const locale = await getLocale();

  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className={`${mulish.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <NextIntlClientProvider>
          <ThemeProvider>{children}</ThemeProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
