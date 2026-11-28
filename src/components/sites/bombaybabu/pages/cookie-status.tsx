"use client";

// "Tu decisión ahora mismo" card + "Cambiar mis preferencias" (cookies page, CMS `cookieButton` block).
import { useEffect, useState } from "react";
import type { Locale } from "@/lib/routes";
import { useSiteState } from "../site-state";
import { btn } from "../ui";

type Consent = { version: number; date: string; categories: Record<string, boolean> };

const CATEGORIES = [
  { id: "necesarias", locked: true, es: "Necesarias y de funcionamiento", en: "Necessary and functional" },
  { id: "analitica", locked: false, es: "Medición", en: "Measurement" },
  { id: "marketing", locked: false, es: "Publicidad", en: "Advertising" },
] as const;

function readConsent(): Consent | null {
  try {
    const v = JSON.parse(localStorage.getItem("bb_consentimiento") ?? "null");
    return v && typeof v === "object" && v.categories && v.date ? (v as Consent) : null;
  } catch {
    return null;
  }
}

export function CookieStatus({ locale }: { locale: Locale }) {
  const { openDialog, dialog } = useSiteState();
  const [consent, setConsent] = useState<Consent | null>(null);
  const es = locale === "es";

  // Re-read whenever the cookie dialog opens/closes (that is where the choice is saved).
  useEffect(() => {
    queueMicrotask(() => setConsent(readConsent()));
  }, [dialog]);

  return (
    <div>
      <div className="mb-5 rounded-card border border-arena-800 bg-arena-900 p-5">
        <p className="mb-3 text-2xs font-bold tracking-[.14em] text-arena-650 uppercase">
          {es ? "Tu decisión ahora mismo" : "Your choice right now"}
        </p>
        {consent ? (
          <>
            <ul className="flex flex-col gap-2 text-base">
              {CATEGORIES.map((c) => {
                const on = c.locked || !!consent.categories[c.id];
                return (
                  <li
                    key={c.id}
                    className="flex items-center justify-between gap-4 border-b border-arena-800/70 pb-2 last:border-0"
                  >
                    <span>{es ? c.es : c.en}</span>
                    <span
                      className={`inline-flex h-7 items-center gap-2 rounded-pill px-3 text-sm font-semibold ${on ? "bg-[#2e5d4b]/30 text-[#74c4a6]" : "bg-arena-850 text-arena-500"}`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-pill ${on ? "bg-[#74c4a6]" : "bg-arena-600"}`} />
                      {on ? (es ? "Aceptadas" : "Accepted") : es ? "Rechazadas" : "Rejected"}
                    </span>
                  </li>
                );
              })}
            </ul>
            <p className="mt-3 text-sm text-arena-650">
              {es ? "Guardada el " : "Saved on "}
              {new Date(consent.date).toLocaleDateString(es ? "es-ES" : "en-GB", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
              {es ? " · versión del texto " : " · text version "}
              {consent.version}
            </p>
          </>
        ) : (
          <p className="text-base text-arena-500">
            {es
              ? "Todavía no has decidido: por ahora solo están activas las cookies necesarias."
              : "You have not decided yet: for now only the necessary cookies are active."}
          </p>
        )}
      </div>
      <button type="button" onClick={() => openDialog("cookies")} className={`${btn.outline} h-10 px-4 text-base`}>
        {es ? "Cambiar mis preferencias" : "Change my preferences"}
      </button>
    </div>
  );
}
