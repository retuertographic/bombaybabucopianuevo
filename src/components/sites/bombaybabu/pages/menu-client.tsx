"use client";

import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import type { Locale } from "@/lib/routes";
import { Modal } from "../modal";
import { useSiteState } from "../site-state";
import { FillImage, IMAGE_BG, SiteLink, btn } from "../ui";
import { COPY, allergenLabel, dishSpiceLabel } from "./menu-copy";
import { AllergenIcon, ChilliScale, CloseSmallIcon, GridIcon, ListIcon, NextIcon, PrevIcon } from "./menu-icons";
import type { DishView, MenuPill, PriceRow, SectionView } from "./menu-types";

/* Offsets under the sticky header + menu nav (CSS vars measured below, as on the source). */
const TOP_UNDER_NAV = "top-[calc(var(--header-h,76px)+var(--nav-carta-h,128px))]";
const SCROLL_UNDER_NAV = "scroll-mt-[calc(var(--header-h,76px)+var(--nav-carta-h,128px)-var(--scroll-pad,96px))]";
const VIEW_KEY = "bb-vista-carta";

function cssPx(name: string, fallback: number): number {
  const v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name));
  return Number.isFinite(v) ? v : fallback;
}

/** Keeps a CSS custom property on <html> equal to an element's height while mounted. */
function useHeightVar(ref: React.RefObject<HTMLElement | null>, name: string) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const root = document.documentElement;
    const ro = new ResizeObserver(() => root.style.setProperty(name, `${el.offsetHeight}px`));
    ro.observe(el);
    return () => {
      ro.disconnect();
      root.style.removeProperty(name);
    };
  }, [ref, name]);
}

/* ------------------------------------------------------------------ */
/* Sticky nav: menu switcher pills + section links with scroll spy      */
/* ------------------------------------------------------------------ */

export function MenuNav({
  locale,
  pills,
  sections,
}: {
  locale: Locale;
  pills: MenuPill[];
  sections: { id: string; title: string }[];
}) {
  const c = COPY[locale];
  const ref = useRef<HTMLDivElement>(null);
  const linksRef = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState<string | null>(null);
  useHeightVar(ref, "--nav-carta-h");

  // Scroll spy: the last section that has reached the nav is the current one (stays on the
  // last section further down the page, as on the source).
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const offset = cssPx("--header-h", 76) + cssPx("--nav-carta-h", 128) + 2;
      let current: string | null = null;
      for (const s of sections) {
        const el = document.getElementById(s.id);
        if (!el) continue;
        const r = el.getBoundingClientRect();
        if (r.top <= offset) current = s.id;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [sections]);

  // Keep the current section link visible in the horizontally scrollable row (mobile).
  useEffect(() => {
    const ul = linksRef.current;
    const li = active ? ul?.querySelector<HTMLElement>(`[data-id="${active}"]`) : null;
    if (ul && li && ul.scrollWidth > ul.clientWidth) {
      // When it is (partly) out of view, bring it to the start of the row, as the source does.
      const u = ul.getBoundingClientRect();
      const r = li.getBoundingClientRect();
      if (r.left < u.left || r.right > u.right) {
        ul.scrollTo({ left: ul.scrollLeft + r.left - u.left, behavior: "smooth" });
      }
    }
  }, [active]);

  return (
    <div
      ref={ref}
      data-nav-carta="true"
      className="sticky top-[var(--header-h,76px)] z-40 border-y border-arena-800 bg-arena-900/95 backdrop-blur"
    >
      <div className="container-bb py-2">
        <nav aria-label={c.menusNav}>
          <ul className="-mx-1 flex gap-2 overflow-x-auto px-1 pt-2.5 pb-1 md:mx-0 md:flex-wrap md:overflow-visible md:px-0 md:pb-0">
            {pills.map((p) => (
              <li key={p.href} className="relative shrink-0">
                <SiteLink
                  href={p.href}
                  aria-current={p.active ? "page" : undefined}
                  className={cn(
                    "inline-flex h-11 items-center rounded-pill border-[1.5px] px-4 text-base font-semibold whitespace-nowrap transition-colors",
                    p.active
                      ? "border-accent-light bg-accent-light text-arena-950"
                      : "border-arena-600 text-arena-500 hover:border-arena-500 hover:text-arena-100",
                  )}
                >
                  {p.label}
                </SiteLink>
                {p.badge && (
                  <span className="absolute -top-2.5 left-1/2 inline-flex h-[20px] -translate-x-1/2 items-center rounded-[5px] bg-ambar-500 px-2 text-[10px] font-bold tracking-[.12em] text-arena-950 uppercase shadow-[0_2px_6px_rgba(0,0,0,.45)]">
                    {c.newBadge}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </nav>
      </div>
      {sections.length > 1 && (
        <nav aria-label={c.sectionsNav} className="border-t border-arena-800">
          <ul ref={linksRef} className="container-bb flex justify-between gap-6 overflow-x-auto md:justify-start">
            {sections.map((s) => (
              <li key={s.id} data-id={s.id} className="shrink-0">
                <a
                  href={`#${s.id}`}
                  aria-current={active === s.id ? "location" : undefined}
                  className={cn(
                    "inline-flex min-h-11 items-center px-1 text-base whitespace-nowrap transition-colors",
                    active === s.id ? "font-semibold text-accent-light" : "text-arena-500 hover:text-arena-100",
                  )}
                >
                  {s.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Dish building blocks                                                 */
/* ------------------------------------------------------------------ */

function Price({ value, className }: { value: string; className?: string }) {
  return <span className={cn("shrink-0 font-bold text-accent-light tabular-nums", className)}>{value}</span>;
}

function Spice({ level, locale, className }: { level: number; locale: Locale; className: string }) {
  return (
    <span className={cn("flex items-center gap-1.5 text-sm text-arena-500", className)}>
      <ChilliScale level={level} size={14} />
      {dishSpiceLabel(level, locale)}
    </span>
  );
}

function Allergens({ list, locale, className }: { list: string[]; locale: Locale; className?: string }) {
  if (!list.length) return null;
  return (
    <ul className={cn("mt-2 flex flex-wrap gap-1.5", className)}>
      <li className="sr-only">{COPY[locale].contains}</li>
      {list.map((a) => (
        <li key={a}>
          <span className="inline-flex items-center gap-1.5 rounded-tag bg-arena-850 py-1 pr-2.5 pl-1.5 text-2xs font-bold tracking-[.07em] text-arena-400 uppercase">
            <AllergenIcon id={a} size={16} />
            {allergenLabel(a, locale)}
          </span>
        </li>
      ))}
    </ul>
  );
}

const ROW_BTN =
  "-mx-2 px-2 cursor-pointer rounded-card transition-colors hover:bg-arena-900/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-light";

function rowProps(d: DishView, locale: Locale, onOpen: () => void) {
  return {
    role: "button",
    tabIndex: 0,
    "aria-label": `${d.name}, ${COPY[locale].seeDetails}`,
    onClick: onOpen,
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        onOpen();
      }
    },
  } as const;
}

function GridRow({ d, locale, onOpen }: { d: DishView; locale: Locale; onOpen: () => void }) {
  return (
    <div
      {...rowProps(d, locale, onOpen)}
      className={cn(ROW_BTN, "flex flex-col gap-3 py-5 md:flex-row md:items-start md:gap-6")}
    >
      <div className="relative shrink-0">
        <div
          className={cn("relative", IMAGE_BG, "aspect-[16/10] w-full rounded-card md:aspect-auto md:h-28 md:w-28")}
          {...(d.image ? {} : { role: "img", "aria-label": d.name })}
        >
          {d.image && <FillImage src={d.image.src} alt={d.image.alt} sizes="(min-width: 768px) 112px, 100vw" />}
        </div>
        {d.price && (
          <span className="absolute right-3 bottom-3 rounded-pill bg-arena-950/85 px-3 py-1 backdrop-blur md:hidden">
            <Price value={d.price} />
          </span>
        )}
      </div>
      <div className="flex min-w-0 flex-1 items-start justify-between gap-5">
        <div className="max-w-[70ch]">
          <p className="font-display text-lg">{d.name}</p>
          {d.description && <p className="mt-1 text-base text-arena-500">{d.description}</p>}
          {d.labels.map((l) => (
            <p key={l} className="mt-1 text-sm text-arena-650">
              {l}
            </p>
          ))}
          {d.spice !== undefined && <Spice level={d.spice} locale={locale} className="mt-2" />}
          <Allergens list={d.allergens} locale={locale} />
        </div>
        <span className="hidden md:contents">{d.price && <Price value={d.price} />}</span>
      </div>
    </div>
  );
}

function ListRow({ d, locale, onOpen }: { d: DishView; locale: Locale; onOpen: () => void }) {
  return (
    <div {...rowProps(d, locale, onOpen)} className={cn(ROW_BTN, "py-3.5")}>
      <div className="flex items-baseline justify-between gap-5">
        <p className="font-display text-base font-semibold">{d.name}</p>
        {d.price && <Price value={d.price} />}
      </div>
      {d.description && <p className="mt-0.5 line-clamp-1 text-sm text-arena-500">{d.description}</p>}
      {(d.spice !== undefined || d.allergens.length > 0) && (
        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
          {d.spice !== undefined && <Spice level={d.spice} locale={locale} className="" />}
          <Allergens list={d.allergens} locale={locale} className="mt-0!" />
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Dish detail dialog ("ficha"), with previous/next inside the section  */
/* ------------------------------------------------------------------ */

const NAV_BTN =
  "flex h-12 w-12 shrink-0 items-center justify-center rounded-pill border border-arena-100/20 bg-arena-950/70 text-arena-100 transition-colors hover:border-arena-100/40 hover:bg-arena-950 disabled:opacity-25 disabled:hover:border-arena-100/20 disabled:hover:bg-arena-950/70";

function DishDialog({
  section,
  index,
  locale,
  onIndex,
  onClose,
}: {
  section: SectionView;
  index: number;
  locale: Locale;
  onIndex: (i: number) => void;
  onClose: () => void;
}) {
  const c = COPY[locale];
  const d = section.dishes[index];
  const total = section.dishes.length;
  const prev = index > 0 ? () => onIndex(index - 1) : undefined;
  const next = index < total - 1 ? () => onIndex(index + 1) : undefined;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" && index > 0) onIndex(index - 1);
      if (e.key === "ArrowRight" && index < total - 1) onIndex(index + 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, total, onIndex]);

  const prevBtn = (extra = "") => (
    <button type="button" aria-label={c.prevDish} disabled={!prev} onClick={prev} className={cn(NAV_BTN, extra)}>
      <PrevIcon />
    </button>
  );
  const nextBtn = (extra = "") => (
    <button type="button" aria-label={c.nextDish} disabled={!next} onClick={next} className={cn(NAV_BTN, extra)}>
      <NextIcon />
    </button>
  );

  return (
    <Modal
      open
      onClose={onClose}
      labelledBy="ficha-plato-titulo"
      className="flex animate-fade flex-col items-center justify-center gap-3 bg-arena-950/90 p-4 backdrop-blur-sm md:p-8"
    >
      <p className="shrink-0 text-center text-2xs font-bold tracking-[.16em] text-accent-light uppercase">
        {section.title}
        <span className="ml-2 font-normal tracking-normal text-arena-500">
          {index + 1}/{total}
        </span>
      </p>
      <div className="flex min-h-0 w-full items-center justify-center gap-2 md:w-auto md:gap-4">
        {prevBtn("max-md:hidden")}
        <div
          key={d.key}
          className="relative flex max-h-[86vh] w-full animate-pop flex-col overflow-hidden rounded-[16px] border border-arena-800 bg-arena-900 md:w-[640px]"
        >
          <button
            type="button"
            aria-label={c.close}
            onClick={onClose}
            className="absolute top-3 right-3 z-10 flex h-11 w-11 items-center justify-center rounded-pill bg-arena-950/70 text-arena-100 hover:bg-arena-950"
          >
            <CloseSmallIcon />
          </button>
          <div className="min-h-0 overflow-y-auto">
            <div
              className={cn("relative", IMAGE_BG, "aspect-[4/3] w-full")}
              {...(d.image ? {} : { role: "img", "aria-label": d.name })}
            >
              {d.image ? (
                <Image
                  src={d.image.src}
                  alt={d.image.alt}
                  fill
                  priority
                  sizes="(min-width: 768px) 640px, 100vw"
                  className="object-cover"
                />
              ) : (
                <span className="absolute bottom-3 left-3 text-2xs font-semibold tracking-[.14em] text-arena-100/40 uppercase">
                  {d.name}
                </span>
              )}
            </div>
            <div className="p-6 md:p-7">
              <div className="flex items-baseline justify-between gap-5">
                <h2 id="ficha-plato-titulo" className="text-2xl">
                  {d.name}
                </h2>
                {d.price && <Price value={d.price} className="text-lg" />}
              </div>
              {d.description && <p className="mt-2 text-base text-arena-500">{d.description}</p>}
              {d.labels.map((l) => (
                <p key={l} className="mt-1 text-sm text-arena-650">
                  {l}
                </p>
              ))}
              {d.spice !== undefined && <Spice level={d.spice} locale={locale} className="mt-3" />}
              <Allergens list={d.allergens} locale={locale} />
            </div>
          </div>
        </div>
        {nextBtn("max-md:hidden")}
      </div>
      <div className="flex shrink-0 items-center gap-3 md:hidden">
        {prevBtn()}
        {nextBtn()}
      </div>
    </Modal>
  );
}

/** Opens the dish named in `?dish=<slug>` (links from the home page and the menu overlay). */
function DishDeepLink({ onOpen }: { onOpen: (slug: string) => void }) {
  const params = useSearchParams();
  const dish = params.get("dish");
  useEffect(() => {
    if (dish) onOpen(dish);
  }, [dish, onOpen]);
  return null;
}

/* ------------------------------------------------------------------ */
/* Sections with the grid/list toggle                                   */
/* ------------------------------------------------------------------ */

type View = "grid" | "list";
type Open = { s: number; d: number } | null;

export function MenuSections({ locale, sections }: { locale: Locale; sections: SectionView[] }) {
  const c = COPY[locale];
  const [view, setView] = useState<View>("grid");
  const [open, setOpen] = useState<Open>(null);
  const cabRef = useRef<HTMLDivElement>(null);
  useHeightVar(cabRef, "--cab-carta-h");

  // Remembered view, same storage key as the source.
  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(VIEW_KEY);
    } catch {
      /* storage unavailable */
    }
    if (saved === "list") queueMicrotask(() => setView("list"));
  }, []);

  const choose = (v: View) => {
    setView(v);
    try {
      localStorage.setItem(VIEW_KEY, v);
    } catch {
      /* storage unavailable */
    }
  };

  const openSlug = useCallback(
    (slug: string) => {
      const hash = decodeURIComponent(window.location.hash.slice(1));
      const order = [...sections.keys()].sort(
        (a, b) => Number(sections[b].id === hash) - Number(sections[a].id === hash),
      );
      for (const s of order) {
        const d = sections[s].dishes.findIndex((x) => x.slug === slug);
        if (d >= 0) {
          setOpen({ s, d });
          return;
        }
      }
    },
    [sections],
  );

  const close = useCallback(() => {
    setOpen(null);
    // Like the source, drop ?dish= once the dialog is closed and keep the #section.
    const url = new URL(window.location.href);
    if (url.searchParams.has("dish")) {
      url.searchParams.delete("dish");
      window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
    }
  }, []);

  return (
    <div className="pt-6 md:pt-12">
      <div className="relative">
        <div className={cn("pointer-events-none sticky z-30 h-0", TOP_UNDER_NAV)}>
          <div className="container-bb flex h-[var(--cab-carta-h,96px)] items-start justify-end pt-3 md:items-center md:pt-0">
            <div className="pointer-events-auto">
              <div
                className="flex shrink-0 rounded-pill border border-arena-800 bg-arena-950/95 p-0.5 backdrop-blur"
                role="group"
                aria-label={c.view}
              >
                {(
                  [
                    ["grid", c.viewPhotos, <GridIcon key="g" />],
                    ["list", c.viewList, <ListIcon key="l" />],
                  ] as const
                ).map(([v, label, icon]) => (
                  <button
                    key={v}
                    type="button"
                    aria-pressed={view === v}
                    aria-label={label}
                    title={label}
                    onClick={() => choose(v)}
                    className={cn(
                      "flex h-9 w-9 items-center justify-center rounded-pill transition-colors",
                      view === v ? "bg-accent text-accent-fg" : "text-arena-500 hover:text-arena-100",
                    )}
                  >
                    {icon}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {sections.map((s, si) => (
          <section key={s.id} id={s.id} className={cn("pb-6 md:pb-10", SCROLL_UNDER_NAV, si > 0 && "mt-6 md:mt-10")}>
            <div
              ref={si === 0 ? cabRef : undefined}
              {...(si === 0 ? { "data-cab-carta": "" } : {})}
              className={cn("sticky z-20 border-b border-arena-800 bg-arena-950/95 backdrop-blur", TOP_UNDER_NAV)}
            >
              <div className="container-bb py-3">
                <div className="min-w-0 md:pr-28">
                  <h2 className="mb-2 flex min-h-9 items-center pr-24 text-[length:var(--text-xs)] font-bold tracking-[.16em] text-accent-light uppercase md:mb-0.5 md:min-h-0 md:pr-0">
                    {s.title}
                  </h2>
                  <p className="line-clamp-2 min-h-[2lh] text-sm text-arena-500 md:text-base">{s.intro}</p>
                </div>
              </div>
            </div>
            <div className="container-bb">
              <ul className="mt-1">
                {s.dishes.map((d, di) => (
                  <li key={d.key}>
                    {view === "grid" ? (
                      <GridRow d={d} locale={locale} onOpen={() => setOpen({ s: si, d: di })} />
                    ) : (
                      <ListRow d={d} locale={locale} onOpen={() => setOpen({ s: si, d: di })} />
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </section>
        ))}
      </div>

      {open && sections[open.s]?.dishes[open.d] && (
        <DishDialog
          section={sections[open.s]}
          index={open.d}
          locale={locale}
          onIndex={(d) => setOpen({ s: open.s, d })}
          onClose={close}
        />
      )}
      <Suspense fallback={null}>
        <DishDeepLink onOpen={openSlug} />
      </Suspense>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Set menus: price and booking card with the visitor's restaurant      */
/* ------------------------------------------------------------------ */

export function PriceCard({
  locale,
  text,
  rows,
  bookHref,
}: {
  locale: Locale;
  text: string;
  rows: PriceRow[];
  bookHref: string;
}) {
  const c = COPY[locale];
  const { restaurant } = useSiteState();
  return (
    <div className="grid items-stretch gap-0 overflow-hidden rounded-card border border-arena-800 bg-arena-900 transition-[transform,border-color,box-shadow] duration-300 md:grid-cols-2">
      <div className="flex flex-col justify-center p-7 md:p-10">
        <h2 className="mb-2 text-2xl md:text-[34px]">{c.priceTitle}</h2>
        <p className="text-base text-arena-500 md:text-lg">{text}</p>
        <div className="mt-6">
          <ul>
            {rows.map((r) => (
              <li
                key={r.label}
                className="flex items-baseline justify-between gap-6 border-b border-arena-800/70 py-2.5 last:border-b-0"
              >
                <span className="text-base">{r.label}</span>
                <span className="flex shrink-0 flex-col items-end gap-0.5 text-lg font-bold text-accent-light tabular-nums">
                  <span>
                    {r.adult}
                    <span className="text-sm font-semibold">/{c.adult}</span>
                  </span>
                  {r.child && (
                    <span>
                      {r.child}
                      <span className="text-sm font-semibold">/{c.child}</span>
                    </span>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div className="mt-7">
          <SiteLink href={bookHref} className={btn.primaryLg}>
            {c.bookNow}
          </SiteLink>
        </div>
      </div>
      <div className="relative order-first min-h-[240px] md:order-none md:min-h-[520px]">
        <div className={cn(IMAGE_BG, "absolute inset-0")}>
          {restaurant.image && (
            <FillImage src={restaurant.image} alt={restaurant.name} sizes="(min-width: 768px) 50vw, 100vw" />
          )}
        </div>
        <div className="absolute inset-x-0 bottom-0 h-2/5 scrim-card" />
        <p className="absolute bottom-5 left-5 md:bottom-6 md:left-6">
          <span className="block text-2xs font-bold tracking-[.16em] text-accent-light uppercase">
            {c.yourRestaurant}
          </span>
          <span className="font-display text-xl text-arena-50 md:text-2xl">{restaurant.name}</span>
        </p>
      </div>
    </div>
  );
}
