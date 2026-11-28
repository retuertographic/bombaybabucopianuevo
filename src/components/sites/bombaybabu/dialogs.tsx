"use client";

import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { CheckIcon, CloseIcon, SearchIcon } from "./icons";
import { Modal } from "./modal";
import { useSiteState } from "./site-state";
import { btn } from "./ui";

function distance([a1, o1]: [number, number], [a2, o2]: [number, number]) {
  const dLat = a1 - a2;
  const dLon = (o1 - o2) * Math.cos((a1 * Math.PI) / 180);
  return dLat * dLat + dLon * dLon;
}

function normalize(s: string) {
  return s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

export function LocationPicker() {
  const { dialog, closeDialog, restaurant, setRestaurant } = useSiteState();
  const open = dialog === "location";
  return open ? (
    <LocationPickerInner key={restaurant.slug} initial={restaurant.slug} onClose={closeDialog} onConfirm={setRestaurant} />
  ) : null;
}

function LocationPickerInner({
  initial,
  onClose,
  onConfirm,
}: {
  initial: string;
  onClose: () => void;
  onConfirm: (slug: string) => void;
}) {
  const { restaurants, dict } = useSiteState();
  const d = dict.picker;
  const [selected, setSelected] = useState(initial);
  const [query, setQuery] = useState("");
  const [origin, setOrigin] = useState<[number, number] | null>(null);
  const [geoMsg, setGeoMsg] = useState(d.sortHint);

  const list = useMemo(() => {
    const q = normalize(query.trim());
    const items = restaurants.filter(
      (r) => !q || normalize(`${r.name} ${r.area} ${r.town}`).includes(q),
    );
    if (origin) items.sort((a, b) => distance([a.lat, a.lng], origin) - distance([b.lat, b.lng], origin));
    return items;
  }, [query, origin, restaurants]);

  const current = restaurants.find((r) => r.slug === selected) ?? restaurants[0];

  function useMyLocation() {
    if (!("geolocation" in navigator)) {
      setGeoMsg(d.geoUnsupported);
      return;
    }
    setGeoMsg(d.locating);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const o: [number, number] = [pos.coords.latitude, pos.coords.longitude];
        setOrigin(o);
        setGeoMsg(d.sorted);
      },
      () => setGeoMsg(d.geoError),
    );
  }

  return (
    <Modal
      open
      onClose={onClose}
      labelledBy="selector-titulo"
      className="flex animate-fade items-end justify-center bg-arena-950/90 p-0 backdrop-blur-sm md:items-center md:p-8"
    >
      <div className="flex h-[100dvh] w-full animate-pop flex-col overflow-hidden border border-arena-800 bg-arena-900 md:h-auto md:max-h-[768px] md:w-[540px] md:rounded-[16px]">
        <div className="relative px-6 pt-7 md:px-8">
          <button
            type="button"
            aria-label={dict.close}
            onClick={onClose}
            className="absolute top-5 right-5 flex h-11 w-11 items-center justify-center rounded-pill text-arena-500 hover:text-arena-100"
          >
            <CloseIcon />
          </button>
          <h2 id="selector-titulo" className="mb-2 text-2xl leading-tight md:text-3xl">
            {d.title}
          </h2>
          <p className="mb-5 max-w-[42ch] text-base text-arena-500">
            {d.text}
          </p>
          <div className="relative">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-arena-650" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={d.search}
              aria-label={d.search}
              className="h-[50px] w-full rounded-field border-[1.5px] border-arena-600 bg-arena-950 pr-4 pl-12 text-md text-arena-100 outline-none placeholder:text-arena-650 focus:border-arena-100"
            />
          </div>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5 md:px-8">
          <p className="mb-2 text-2xs font-bold tracking-[.18em] text-arena-650 uppercase">
            {origin ? d.nearest : d.all}
          </p>
          {list.length === 0 ? (
            <p className="py-4 text-base text-arena-500">{d.none}</p>
          ) : (
            <ul className="flex flex-col gap-1">
              {list.map((r) => {
                const active = r.slug === selected;
                return (
                  <li key={r.slug}>
                    <button
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSelected(r.slug)}
                      className={cn(
                        "flex w-full items-center justify-between gap-4 rounded-card border p-4 text-left transition-colors",
                        active ? "border-accent-light/40 bg-accent/15" : "border-transparent hover:bg-arena-850",
                      )}
                    >
                      <span className="min-w-0">
                        <span className="block font-semibold">{r.name}</span>
                        <span className="block text-sm text-arena-500">
                          {r.area} · {r.town}
                        </span>
                      </span>
                      <span
                        className={cn(
                          "flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-pill border-[1.5px]",
                          active ? "border-accent bg-accent text-accent-fg" : "border-arena-650",
                        )}
                      >
                        {active && <CheckIcon size={12} />}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
        <div className="border-t border-arena-800 bg-arena-900 px-6 pt-4 pb-7 md:px-8">
          <button
            type="button"
            onClick={() => {
              onConfirm(current.slug);
              onClose();
            }}
            className={cn(btn.primary, "w-full")}
          >
            {d.continueWith} {current.short}
          </button>
          <button
            type="button"
            onClick={useMyLocation}
            className="mt-3 flex w-full flex-col items-center rounded-card border border-arena-600 bg-arena-850 px-4 py-3 text-center hover:border-arena-500"
          >
            <span className="max-w-full min-w-0">
              <span className="block text-base font-semibold text-arena-100">{d.useLocation}</span>
              <span className="block truncate text-sm text-arena-500">{geoMsg}</span>
            </span>
          </button>
        </div>
      </div>
    </Modal>
  );
}

export function CookieBanner() {
  const { dialog, saveConsent, dict } = useSiteState();
  const c = dict.cookies;
  const [custom, setCustom] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [marketing, setMarketing] = useState(false);

  return (
    <Modal
      open={dialog === "cookies"}
      onClose={() => saveConsent(false, false)}
      labelledBy="cookies-titulo"
      className="flex animate-fade justify-center bg-arena-950/85 md:items-center"
    >
      <div className="relative flex h-dvh w-full animate-pop flex-col justify-center overflow-y-auto border-arena-800 bg-arena-900 md:h-auto md:max-h-[92vh] md:w-[460px] md:justify-start md:rounded-[16px] md:border">
        <button
          type="button"
          aria-label={dict.close}
          onClick={() => saveConsent(false, false)}
          className="absolute top-4 right-4 flex h-10 w-10 items-center justify-center text-arena-500 hover:text-arena-100"
        >
          <CloseIcon />
        </button>
        <div className="px-6 pt-7">
          <h2 id="cookies-titulo" className="mb-1.5 text-2xl">
            {c.title}
          </h2>
          <p className="text-base text-arena-500">
            {c.text}
          </p>
          {custom && (
            <ul className="mt-5 flex flex-col gap-2">
              {[
                { label: c.necessary[0], desc: c.necessary[1], value: true, set: null },
                { label: c.analytics[0], desc: c.analytics[1], value: analytics, set: setAnalytics },
                { label: c.marketing[0], desc: c.marketing[1], value: marketing, set: setMarketing },
              ].map((c) => (
                <li key={c.label}>
                  <label className="flex items-center justify-between gap-4 rounded-field border border-arena-800 p-4">
                    <span>
                      <span className="block font-semibold">{c.label}</span>
                      <span className="block text-sm text-arena-500">{c.desc}</span>
                    </span>
                    <input
                      type="checkbox"
                      checked={c.value}
                      disabled={!c.set}
                      onChange={(e) => c.set?.(e.target.checked)}
                      className="h-5 w-5 accent-[var(--color-accent)]"
                    />
                  </label>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="mt-7 border-t border-arena-800 bg-arena-950/40 px-6 py-5 md:rounded-b-[16px]">
          <div className="grid grid-cols-2 gap-3">
            <button type="button" onClick={() => saveConsent(false, false)} className={cn(btn.outline, "h-10 w-full px-4 text-base")}>
              {c.reject}
            </button>
            <button type="button" onClick={() => saveConsent(true, true)} className={cn(btn.outline, "h-10 w-full px-4 text-base")}>
              {c.accept}
            </button>
          </div>
          <button
            type="button"
            onClick={() => (custom ? saveConsent(analytics, marketing) : setCustom(true))}
            className={cn(btn.outlineAccent, "mt-3 h-10 w-full px-4 text-base")}
          >
            {custom ? c.save : c.customize}
          </button>
        </div>
      </div>
    </Modal>
  );
}
