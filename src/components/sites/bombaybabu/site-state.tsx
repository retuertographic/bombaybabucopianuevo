"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { RESTAURANTS, type Restaurant } from "./data";

// Same storage keys the source site uses.
const KEY_CONSENT = "bb_consentimiento";
const KEY_LOCATION = "bb_ubicacion";
const KEY_RESTAURANT = "bb_restaurante";

type Dialog = "none" | "cookies" | "location" | "menu";

type SiteState = {
  restaurant: Restaurant;
  setRestaurant: (slug: string) => void;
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

export function SiteStateProvider({ children }: { children: React.ReactNode }) {
  const [slug, setSlug] = useState(RESTAURANTS[0].slug);
  const [dialog, setDialog] = useState<Dialog>("none");

  // First visit flow observed on the source: cookies → location picker.
  useEffect(() => {
    const saved = read(KEY_RESTAURANT);
    const next = saved && RESTAURANTS.some((r) => r.slug === saved) ? saved : null;
    const first: Dialog = !read(KEY_CONSENT) ? "cookies" : !read(KEY_LOCATION) ? "location" : "none";
    // Hydrate client-only preferences after mount.
    queueMicrotask(() => {
      if (next) setSlug(next);
      setDialog(first);
    });
  }, []);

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
      restaurant: RESTAURANTS.find((r) => r.slug === slug) ?? RESTAURANTS[0],
      setRestaurant,
      dialog,
      openDialog: setDialog,
      closeDialog,
      saveConsent,
    }),
    [slug, setRestaurant, dialog, closeDialog, saveConsent],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSiteState(): SiteState {
  const v = useContext(Ctx);
  if (!v) throw new Error("useSiteState must be used inside SiteStateProvider");
  return v;
}
