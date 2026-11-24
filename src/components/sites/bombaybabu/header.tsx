"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { FEATURED_DISH, LOGO, NAV } from "./data";
import { ChevronRightIcon, CloseIcon, MenuIcon, PinIcon } from "./icons";
import { LanguageSelect } from "./language-select";
import { Modal } from "./modal";
import { useSiteState } from "./site-state";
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
  return (
    <Link
      href="/"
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

export function Header() {
  const { dialog, openDialog, closeDialog } = useSiteState();
  const [scrolled, setScrolled] = useState(false);
  const ref = useRef<HTMLElement>(null);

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
          "sticky top-0 z-40 -mb-[var(--header-h,76px)] border-b transition-colors",
          scrolled ? "border-arena-800 bg-arena-950/95 backdrop-blur" : "border-transparent bg-transparent",
        )}
      >
        <div className="container-bb grid grid-cols-[1fr_auto_1fr] items-center py-5">
          <LocationButton />
          <Logo />
          <button type="button" aria-label="Menú" onClick={() => openDialog("menu")} className={ROUND_BTN}>
            <MenuIcon />
          </button>
        </div>
      </header>

      <Modal
        open={dialog === "menu"}
        onClose={closeDialog}
        label="Menú"
        className="flex animate-fade flex-col overflow-y-auto bg-arena-950"
      >
        <div className="w-full border-b border-arena-800">
          <div className="container-bb grid w-full grid-cols-[1fr_auto_1fr] items-center py-5">
            <LocationButton />
            <Logo />
            <button type="button" aria-label="Cerrar" onClick={closeDialog} className={ROUND_BTN}>
              <CloseIcon />
            </button>
          </div>
        </div>
        <div className="container-bb my-auto flex w-full flex-col pt-2 pb-8 md:py-11">
          <div className="grid gap-10 lg:grid-cols-[1fr_1.05fr] lg:gap-14">
            <div className="hidden lg:flex lg:h-full lg:flex-col lg:gap-5">
              <FeaturedCard
                href={FEATURED_DISH.href}
                image={FEATURED_DISH.image}
                title={FEATURED_DISH.name}
                eyebrow="Plato destacado"
                sizes="(min-width: 1024px) 560px, 0px"
                className="min-h-[160px] flex-1"
              />
            </div>
            <div>
              <nav className="-mx-5 md:-mx-10 lg:mx-0">
                <ul className="stagger-in">
                  {NAV.map((item) => (
                    <li key={item.href} className="border-b border-arena-800/60 last:border-b-0">
                      <SiteLink
                        href={item.href}
                        onClick={item.href === "/" ? closeDialog : undefined}
                        className="block px-5 py-3 hover:text-accent-light md:px-10 md:py-4 lg:px-0 lg:py-3"
                      >
                        <span className="mx-auto flex w-full max-w-[760px] items-center justify-between gap-4 font-display text-lg md:text-3xl lg:max-w-none lg:text-2xl">
                          {item.label}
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
