import type { Metadata } from "next";
import { JetBrains_Mono, Mulish } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import "./globals.css";

import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { ThemeProvider } from "@/components/theme-provider";

/**
 * This loads Mulish, the font the design uses for all text, through
 * `next/font`. `next/font` serves the font from this site and reserves its
 * space before it loads, so the text does not jump when the font arrives. Only
 * the two weights the design uses are loaded, to keep the download small.
 */
const mulish = Mulish({
  variable: "--font-mulish",
  subsets: ["latin"],
  weight: ["500", "700"],
});

/**
 * This loads JetBrains Mono, the font the design uses for phone numbers, in the
 * one weight the design needs. It is loaded the same way as Mulish, so numbers
 * do not jump either.
 */
const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: "700",
});

/**
 * This sets the page title and description that browsers and search engines
 * show. The text comes from `messages/en.json`, so all text in the app stays in
 * one place.
 */
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Metadata");
  return {
    title: t("title"),
    description: t("description"),
  };
}

/**
 * This is the outer HTML shared by every page, and it adds the fonts, the
 * translations, the theme, and the nav bar and footer around each page's own
 * content, so every page has the same frame. `suppressHydrationWarning` is
 * needed because the theme adds the `dark` class to `<html>` in the browser
 * before React starts. Without it, React would warn that the HTML from the
 * server and the HTML in the browser are different.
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
          <ThemeProvider>
            <SiteHeader />
            {children}
            <SiteFooter />
          </ThemeProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
