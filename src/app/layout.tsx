import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

// Same font files the source page loads (Fraunces variable + Karla).
const fraunces = localFont({
  variable: "--font-fraunces",
  display: "swap",
  weight: "100 900",
  src: [
    { path: "../../public/sites/bombaybabu/fonts/fraunces-latin.woff2", weight: "100 900", style: "normal" },
  ],
  fallback: ["Iowan Old Style", "Georgia", "serif"],
});

const karla = localFont({
  variable: "--font-karla",
  display: "swap",
  src: [
    { path: "../../public/sites/bombaybabu/fonts/karla-latin.woff2", weight: "400 700", style: "normal" },
  ],
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});

export const metadata: Metadata = {
  title: "Bombay Babu · Mejor restaurante de comida india en Tenerife",
  description:
    "Cocina del norte de la India: especias, marinados y tandoori. Ocho restaurantes en Tenerife con la misma carta y los mismos precios.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      suppressHydrationWarning
      lang="es"
      data-scroll-behavior="smooth"
      className={`${fraunces.variable} ${karla.variable}`}
      style={
        {
          "--accent-bg": "#9E2A55",
          "--accent-hover": "#85234A",
          "--accent-fg": "#F8F1EF",
          "--accent-light": "#E4779F",
        } as React.CSSProperties
      }
    >
      <body>
        {/* Enables reveal styles only when JS runs, like the source's html.js */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
        {children}
      </body>
    </html>
  );
}
