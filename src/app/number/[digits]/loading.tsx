import { useTranslations } from "next-intl";

/**
 * This is shown while a number's reports are loading. It has gray blocks in the
 * places where the number, the risk level and the counts will appear, so the
 * visitor sees at once that the page is coming and the layout does not jump
 * when it arrives. The blocks mean nothing to a screen reader, which hears
 * "Loading reports" instead.
 */
export default function Loading() {
  const t = useTranslations("NumberPage");

  return (
    <main className="mx-auto flex w-full max-w-260 flex-1 flex-col gap-6 px-4 py-6">
      <p role="status" className="sr-only">
        {t("loading")}
      </p>
      <div className="flex flex-col gap-2" aria-hidden="true">
        <div className="h-8 w-56 rounded-md bg-hairline" />
        <div className="h-5 w-40 rounded-md bg-hairline" />
      </div>
      <div className="h-22 rounded-lg bg-hairline" aria-hidden="true" />
      <div className="h-36 rounded-lg bg-hairline" aria-hidden="true" />
    </main>
  );
}
