"use client";

import { catchError, type ErrorInfo } from "next/error";
import { useTranslations } from "next-intl";

import { LoadError } from "@/components/load-error";

/**
 * This is the message that replaces the feed when its reports could not be
 * loaded.
 */
function RecentReportsFallback(_props: object, { retry }: ErrorInfo) {
  const t = useTranslations("RecentReports");

  return <LoadError text={t("error")} onRetry={retry} />;
}

/**
 * This wraps the feed and catches its errors, so only the feed is replaced by a
 * message. The search box above it keeps working, and checking a number is what
 * most visitors came for.
 */
export const RecentReportsError = catchError(RecentReportsFallback);
