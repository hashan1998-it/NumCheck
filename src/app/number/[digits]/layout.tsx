import { SearchPill } from "@/components/search-pill";
import { WithSidebar } from "@/components/with-sidebar";

/**
 * This adds the sidebar to every number page, and on phones also a search box
 * at the top, because the nav bar has no room for one there. Both stay in place
 * while the reports load, so the page does not jump and a visitor who starts
 * typing early does not lose the text.
 */
export default function NumberLayout({
  children,
}: LayoutProps<"/number/[digits]">) {
  return (
    <>
      <div className="px-4 pt-6 md:hidden">
        <SearchPill />
      </div>
      <WithSidebar>{children}</WithSidebar>
    </>
  );
}
