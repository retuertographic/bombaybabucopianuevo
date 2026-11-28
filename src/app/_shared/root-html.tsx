import localFont from "next/font/local";
import type { Locale } from "@/lib/cms";
import { DEFAULT_RESTAURANT, RESTAURANTS } from "@/components/sites/bombaybabu/data";
import { SiteShell } from "@/components/sites/bombaybabu/site-shell";
import "../globals.css";

// Same font files the source page loads (Fraunces variable + Karla).
const fraunces = localFont({
  variable: "--font-fraunces",
  display: "swap",
  weight: "100 900",
  src: [{ path: "../../../public/sites/bombaybabu/fonts/fraunces-latin.woff2", weight: "100 900", style: "normal" }],
  fallback: ["Iowan Old Style", "Georgia", "serif"],
});

const karla = localFont({
  variable: "--font-karla",
  display: "swap",
  src: [{ path: "../../../public/sites/bombaybabu/fonts/karla-latin.woff2", weight: "400 700", style: "normal" }],
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});

const accent = RESTAURANTS.find((r) => r.slug === DEFAULT_RESTAURANT)!.accent;

/** <html> + <body> shared by the Spanish and English root layouts. */
export function RootHtml({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  return (
    <html
      suppressHydrationWarning
      lang={locale}
      data-scroll-behavior="smooth"
      className={`${fraunces.variable} ${karla.variable}`}
      style={
        {
          "--accent-bg": accent.bg,
          "--accent-hover": accent.hover,
          "--accent-fg": accent.fg,
          "--accent-light": accent.light,
        } as React.CSSProperties
      }
    >
      <body>
        {/* Enables reveal styles only when JS runs, like the source's html.js */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
        <SiteShell locale={locale}>{children}</SiteShell>
      </body>
    </html>
  );
}
