"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { Locale } from "@/lib/cms";
import type { Accent, RestaurantSummary } from "./data";
import { DICT, type Dict } from "./dict";

// Same storage keys the source site uses.
const KEY_CONSENT = "bb_consentimiento";
const KEY_LOCATION = "bb_ubicacion";
const KEY_RESTAURANT = "bb_restaurante";

type Dialog = "none" | "cookies" | "location" | "menu";

type SiteState = {
  locale: Locale;
  dict: Dict;
  restaurants: RestaurantSummary[];
  restaurant: RestaurantSummary;
  setRestaurant: (slug: string) => void;
  /** Restaurant pages force their own accent while mounted. */
  setPageRestaurant: (slug: string | null) => void;
  dialog: Dialog;
  openDialog: (d: Dialog) => void;
  closeDialog: () => void;
  saveConsent: (analytics: boolean, marketing: boolean) => void;
};

const Ctx = createContext<SiteState | null>(null);

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
function write(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* storage unavailable */
  }
}

export function applyAccent(a: Accent) {
  const s = document.documentElement.style;
  s.setProperty("--accent-bg", a.bg);
  s.setProperty("--accent-hover", a.hover);
  s.setProperty("--accent-fg", a.fg);
  s.setProperty("--accent-light", a.light);
}

export function SiteStateProvider({
  locale,
  restaurants,
  defaultRestaurant,
  children,
}: {
  locale: Locale;
  restaurants: RestaurantSummary[];
  defaultRestaurant: string;
  children: React.ReactNode;
}) {
  const [slug, setSlug] = useState(defaultRestaurant);
  const [pageSlug, setPageSlug] = useState<string | null>(null);
  const [dialog, setDialog] = useState<Dialog>("none");

  // First visit flow observed on the source: cookies → location picker.
  useEffect(() => {
    const saved = read(KEY_RESTAURANT);
    const next = saved && restaurants.some((r) => r.slug === saved) ? saved : null;
    const first: Dialog = !read(KEY_CONSENT) ? "cookies" : !read(KEY_LOCATION) ? "location" : "none";
    queueMicrotask(() => {
      if (next) setSlug(next);
      setDialog(first);
    });
  }, [restaurants]);

  const find = useCallback((s: string | null) => restaurants.find((r) => r.slug === s), [restaurants]);
  const restaurant = find(slug) ?? restaurants[0];

  useEffect(() => {
    applyAccent((find(pageSlug) ?? restaurant).accent);
  }, [pageSlug, restaurant, find]);

  const setRestaurant = useCallback((s: string) => {
    setSlug(s);
    write(KEY_RESTAURANT, s);
    write(KEY_LOCATION, new Date().toISOString());
  }, []);

  const closeDialog = useCallback(() => {
    setDialog((d) => {
      if (d === "location") write(KEY_LOCATION, new Date().toISOString());
      return "none";
    });
  }, []);

  const saveConsent = useCallback((analytics: boolean, marketing: boolean) => {
    write(
      KEY_CONSENT,
      JSON.stringify({
        version: 1,
        date: new Date().toISOString(),
        categories: { necesarias: true, analitica: analytics, marketing },
      }),
    );
    setDialog(read(KEY_LOCATION) ? "none" : "location");
  }, []);

  const value = useMemo<SiteState>(
    () => ({
      locale,
      dict: DICT[locale],
      restaurants,
      restaurant,
      setRestaurant,
      setPageRestaurant: setPageSlug,
      dialog,
      openDialog: setDialog,
      closeDialog,
      saveConsent,
    }),
    [locale, restaurants, restaurant, setRestaurant, dialog, closeDialog, saveConsent],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSiteState(): SiteState {
  const v = useContext(Ctx);
  if (!v) throw new Error("useSiteState must be used inside SiteStateProvider");
  return v;
}

/**
 * Drop into a restaurant page: applies that restaurant's accent while mounted
 * (the source does not change the saved selection; pass select to do so).
 */
export function PageRestaurant({ slug, select = false }: { slug: string; select?: boolean }) {
  const { setPageRestaurant, setRestaurant } = useSiteState();
  useEffect(() => {
    setPageRestaurant(slug);
    if (select) setRestaurant(slug);
    return () => setPageRestaurant(null);
  }, [slug, select, setPageRestaurant, setRestaurant]);
  return null;
}
