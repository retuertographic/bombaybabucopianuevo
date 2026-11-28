"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { alternate } from "@/lib/routes";
import type { Locale } from "@/lib/cms";
import { CheckIcon, ChevronDownIcon } from "./icons";
import { useSiteState } from "./site-state";
import { DICT } from "./dict";

const OPTIONS: Locale[] = ["es", "en"];

export function LanguageSelect({ variant }: { variant: "menu" | "footer" }) {
  const { locale, dict } = useSiteState();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  return (
    <div ref={ref} className={cn("relative inline-flex flex-col", variant === "menu" && "w-full")}>
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "flex w-full cursor-pointer items-center justify-between rounded-pill bg-transparent transition-colors hover:text-accent-light focus-visible:ring-2 focus-visible:ring-accent-light focus-visible:outline-none",
          variant === "menu"
            ? "py-4 font-display text-xl text-arena-100 md:text-3xl lg:py-3 lg:text-2xl"
            : "h-11 text-sm font-semibold text-arena-500",
        )}
      >
        <span>{dict.langName}</span>
        <span
          className={cn(
            "flex shrink-0 items-center justify-center transition-transform",
            variant === "menu" ? "h-11 w-11 md:h-12 md:w-12" : "ml-2",
            open && "rotate-180",
          )}
        >
          {variant === "menu" ? <ChevronDownIcon /> : <ChevronDownIcon size={14} strokeWidth={2} />}
        </span>
      </button>
      <div
        role="menu"
        aria-label={dict.language}
        hidden={!open}
        className="absolute bottom-full left-0 z-50 mb-2 w-full min-w-[11rem] overflow-hidden rounded-field border-[1.5px] border-arena-700 bg-arena-900 py-1 shadow-[0_16px_40px_rgba(0,0,0,.45)]"
      >
        {OPTIONS.map((l) => {
          const current = l === locale;
          return (
            <Link
              key={l}
              role="menuitem"
              href={alternate(pathname, l)}
              hrefLang={l}
              lang={l}
              aria-current={current ? "true" : undefined}
              onClick={() => setOpen(false)}
              className={cn(
                "flex items-center justify-between gap-4 px-4 py-2.5 text-md transition-colors hover:bg-arena-850 focus-visible:bg-arena-850 focus-visible:outline-none",
                current ? "text-accent-light" : "text-arena-100",
              )}
            >
              {DICT[l].langName}
              {current && <CheckIcon />}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
