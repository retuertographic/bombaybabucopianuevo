"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { href, type RouteKey } from "@/lib/routes";
import { LOGO } from "./constants";
import { ChevronRightIcon, CloseIcon, MenuIcon, PinIcon } from "./icons";
import { LanguageSelect } from "./language-select";
import { Modal } from "./modal";
import { useSiteState } from "./site-state";
import type { Dict } from "./dict";
import { FeaturedCard, SiteLink } from "./ui";

function LocationButton() {
  const { restaurant, openDialog } = useSiteState();
  return (
    <button
      type="button"
      onClick={() => openDialog("location")}
      className="-my-2 flex min-h-11 items-center gap-2 justify-self-start py-2 text-base hover:text-accent-light md:text-md"
    >
      <PinIcon className="text-accent-light" />
      <span className="max-w-[7rem] truncate sm:max-w-[9rem] md:max-w-none">{restaurant.short}</span>
    </button>
  );
}

function Logo() {
  const { locale } = useSiteState();
  return (
    <Link
      href={href("home", locale)}
      aria-label="Bombay Babu"
      className="-my-2 flex min-h-11 flex-col justify-center py-2 text-center max-md:translate-x-1.5"
    >
      <Image
        src={LOGO.src}
        alt="Bombay Babu · indian tandoori restaurants"
        width={LOGO.width}
        height={LOGO.height}
        priority
        draggable={false}
        className="pointer-events-none h-9 w-auto select-none md:h-12"
      />
    </Link>
  );
}

const ROUND_BTN =
  "flex h-11 w-11 items-center justify-center justify-self-end rounded-pill border-[1.5px] border-arena-600 hover:border-arena-500 md:h-12 md:w-12";

const NAV_KEYS: (keyof Dict["nav"] & RouteKey)[] = [
  "home",
  "menus",
  "restaurants",
  "book",
  "order",
  "giftCard",
  "about",
  "contact",
];

/** Pages whose hero image sits under a transparent header (as on the source). */
function isOverlayRoute(pathname: string): boolean {
  const p = pathname.replace(/^\/en(?=\/|$)/, "") || "/";
  if (p === "/") return true;
  const parts = p.split("/").filter(Boolean);
  if ((parts[0] === "carta" || parts[0] === "menu") && parts.length === 2) return true;
  if ((parts[0] === "restaurantes" || parts[0] === "restaurants") && parts.length === 2) return true;
  return false;
}

export type FeaturedDishProps = { href: string; image: string; title: string };

export function Header({ featured }: { featured: FeaturedDishProps }) {
  const { dialog, openDialog, closeDialog, dict, locale } = useSiteState();
  const [scrolled, setScrolled] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const pathname = usePathname();
  const overlay = isOverlayRoute(pathname);

  // Close the menu overlay after navigating.
  useEffect(() => {
    if (dialog === "menu") closeDialog();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    const el = ref.current;
    const ro = new ResizeObserver(() => {
      if (el) document.documentElement.style.setProperty("--header-h", `${el.offsetHeight}px`);
    });
    if (el) ro.observe(el);
    return () => {
      window.removeEventListener("scroll", onScroll);
      ro.disconnect();
    };
  }, []);

  return (
    <>
      <header
        ref={ref}
        className={cn(
          "sticky top-0 z-40 border-b transition-colors",
          overlay && "-mb-[var(--header-h,76px)]",
          scrolled || !overlay ? "border-arena-800 bg-arena-950/95 backdrop-blur" : "border-transparent bg-transparent",
        )}
      >
        <div className="container-bb grid grid-cols-[1fr_auto_1fr] items-center py-5">
          <LocationButton />
          <Logo />
          <button type="button" aria-label={dict.menu} onClick={() => openDialog("menu")} className={ROUND_BTN}>
            <MenuIcon />
          </button>
        </div>
      </header>

      <Modal
        open={dialog === "menu"}
        onClose={closeDialog}
        label={dict.menu}
        className="flex animate-fade flex-col overflow-y-auto bg-arena-950"
      >
        <div className="w-full border-b border-arena-800">
          <div className="container-bb grid w-full grid-cols-[1fr_auto_1fr] items-center py-5">
            <LocationButton />
            <Logo />
            <button type="button" aria-label={dict.close} onClick={closeDialog} className={ROUND_BTN}>
              <CloseIcon />
            </button>
          </div>
        </div>
        <div className="container-bb my-auto flex w-full flex-col pt-2 pb-8 md:py-11">
          <div className="grid gap-10 lg:grid-cols-[1fr_1.05fr] lg:gap-14">
            <div className="hidden lg:flex lg:h-full lg:flex-col lg:gap-5">
              <FeaturedCard
                href={featured.href}
                image={featured.image}
                title={featured.title}
                eyebrow={dict.featuredDish}
                sizes="(min-width: 1024px) 560px, 0px"
                className="min-h-[160px] flex-1"
              />
            </div>
            <div>
              <nav className="-mx-5 md:-mx-10 lg:mx-0">
                <ul className="stagger-in">
                  {NAV_KEYS.map((key) => (
                    <li key={key} className="border-b border-arena-800/60 last:border-b-0">
                      <SiteLink
                        href={href(key, locale)}
                        onClick={closeDialog}
                        className="block px-5 py-3 no-underline! hover:text-accent-light md:px-10 md:py-4 lg:px-0 lg:py-3"
                      >
                        <span className="mx-auto flex w-full max-w-[760px] items-center justify-between gap-4 font-display text-lg md:text-3xl lg:max-w-none lg:text-2xl">
                          {dict.nav[key]}
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center md:h-12 md:w-12 lg:h-8 lg:w-8">
                            <ChevronRightIcon />
                          </span>
                        </span>
                      </SiteLink>
                    </li>
                  ))}
                </ul>
              </nav>
              <div className="mx-auto mt-4 flex w-full max-w-[760px] items-center md:mt-6 lg:max-w-none">
                <LanguageSelect variant="menu" />
              </div>
            </div>
          </div>
        </div>
      </Modal>
    </>
  );
}
