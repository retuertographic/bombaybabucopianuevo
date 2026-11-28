"use client";

import { useEffect, useState } from "react";
import type { Locale } from "@/lib/routes";
import { MapPinIcon } from "./restaurant-icons";

const STATUS_COPY = {
  es: {
    open: (closes: string) => `Abierto ahora · cierra a las ${closes}`,
    closed: (opens: string) => `Cerrado ahora · abre a las ${opens}`,
  },
  en: {
    open: (closes: string) => `Open now · closes at ${closes}`,
    closed: (opens: string) => `Closed now · opens at ${opens}`,
  },
};

const TIME_ZONE = "Atlantic/Canary";

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
}

/** Minutes since midnight in the Canary Islands, whatever the visitor's own time zone. */
function canaryMinutes(now: Date): number {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: TIME_ZONE,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
  return get("hour") * 60 + get("minute");
}

function isOpen(opens: string, closes: string, now: Date): boolean {
  const m = canaryMinutes(now);
  const o = toMinutes(opens);
  const c = toMinutes(closes);
  return o <= c ? m >= o && m < c : m >= o || m < c;
}

/**
 * Live "open now / closed now" badge. Server HTML shows the neutral opening
 * hours (as the source does); the live state is computed after hydration.
 */
export function OpenStatus({
  locale,
  opens,
  closes,
  hoursText,
}: {
  locale: Locale;
  opens: string;
  closes: string;
  hoursText: string;
}) {
  const [open, setOpen] = useState<boolean | null>(null);

  useEffect(() => {
    const tick = () => setOpen(isOpen(opens, closes, new Date()));
    const first = window.setTimeout(tick, 0);
    const timer = window.setInterval(tick, 30_000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(timer);
    };
  }, [opens, closes]);

  const c = STATUS_COPY[locale];
  const live = open === true;
  return (
    <span
      className={`mb-3 inline-flex items-center gap-2 rounded-pill px-3.5 py-1.5 text-base font-semibold ${
        live ? "bg-[#2e5d4b]/30 text-[#74c4a6]" : "bg-arena-850 text-arena-500"
      }`}
    >
      <span className={`h-2 w-2 rounded-pill ${live ? "bg-[#74c4a6]" : "bg-arena-600"}`} />
      {open === null ? hoursText : open ? c.open(closes) : c.closed(opens)}
    </span>
  );
}

const MAP_COPY = {
  es: {
    show: "Ver el mapa",
    note: "Carga el mapa de Google. Al pulsar aceptas sus cookies.",
    title: (name: string) => `Mapa de ${name}`,
  },
  en: {
    show: "Show the map",
    note: "Loads the Google map. By tapping you accept its cookies.",
    title: (name: string) => `Map of ${name}`,
  },
};

/** Click-to-load Google Maps embed (no third-party request until the visitor asks). */
export function RestaurantMap({ locale, name, lat, lng }: { locale: Locale; name: string; lat: number; lng: number }) {
  const [loaded, setLoaded] = useState(false);
  const c = MAP_COPY[locale];

  if (loaded) {
    return (
      <div className="min-h-[320px] overflow-hidden rounded-card border border-arena-800">
        <iframe
          title={c.title(name)}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
          className="h-full min-h-[320px] w-full"
          src={`https://www.google.com/maps?q=${lat},${lng}&z=16&hl=${locale}&output=embed`}
        />
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setLoaded(true)}
      className="group flex min-h-[320px] w-full flex-col items-center justify-center gap-3 rounded-card border border-arena-800 bg-arena-900 p-6 text-center transition-colors hover:border-arena-700"
    >
      <span className="flex h-12 w-12 items-center justify-center rounded-pill bg-accent text-accent-fg">
        <MapPinIcon size={22} />
      </span>
      <span className="text-lg font-semibold">{c.show}</span>
      <span className="max-w-[32ch] text-sm text-arena-650">{c.note}</span>
    </button>
  );
}
