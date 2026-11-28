"use client";

import { usePathname } from "next/navigation";
import { href } from "@/lib/routes";
import { BagIcon, CutleryIcon } from "./icons";
import { useSiteState } from "./site-state";
import { SiteLink } from "./ui";

/**
 * The source shows the mobile action bar only on these pages (home, about,
 * contact, halal and legal pages); menus, restaurants, booking, ordering and
 * gift card pages have their own calls to action.
 */
const DOCK_PAGES = new Set([
  "/", "/nosotros", "/contacto", "/halal", "/legal", "/terminos", "/privacidad", "/cookies",
  "/en", "/en/about", "/en/contact", "/en/halal", "/en/legal", "/en/terms", "/en/privacy", "/en/cookies",
]);

function showsDock(pathname: string): boolean {
  return DOCK_PAGES.has(pathname);
}

/** Floating action bar shown only on mobile. */
export function MobileDock() {
  const { locale, dict } = useSiteState();
  const pathname = usePathname();
  const d = dict.dock;
  if (!showsDock(pathname)) return null;
  return (
    <>
      <div aria-hidden="true" className="h-28 md:hidden" />
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex animate-rise-late justify-center px-5 pb-5 md:hidden">
        <div className="pointer-events-auto flex w-full items-center gap-2 rounded-pill border border-arena-600 bg-arena-950/90 p-2.5 shadow-[0_8px_32px_-4px_rgba(0,0,0,.7)] backdrop-blur-lg">
          <SiteLink
            href={href("order", locale)}
            aria-label={d.order}
            className="flex h-13 w-13 shrink-0 items-center justify-center rounded-pill border border-arena-600 bg-arena-900/90 text-arena-100"
          >
            <BagIcon />
          </SiteLink>
          <SiteLink
            href={href("book", locale)}
            className="inline-flex h-13 min-w-0 flex-1 items-center justify-center truncate rounded-pill bg-accent px-5 text-md font-semibold text-accent-fg"
          >
            {d.book}
          </SiteLink>
          <SiteLink
            href={href("menus", locale)}
            aria-label={d.menu}
            className="flex h-13 w-13 shrink-0 items-center justify-center rounded-pill border border-arena-600 bg-arena-900/90 text-arena-100"
          >
            <CutleryIcon />
          </SiteLink>
        </div>
      </div>
    </>
  );
}
