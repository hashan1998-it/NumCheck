import { SearchPill } from "@/components/search-pill";

/**
 * This puts a search box above every number page on phones, where the nav bar
 * has no room for one. It stays in place while the reports load, so a visitor
 * who starts typing early does not lose the text.
 */
export default function NumberLayout({
  children,
}: LayoutProps<"/number/[digits]">) {
  return (
    <>
      <div className="px-4 pt-6 md:hidden">
        <SearchPill />
      </div>
      {children}
    </>
  );
}
