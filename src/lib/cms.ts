import "server-only";
// Typed, read-only access to the content snapshot in src/content/cms.json
// (exported from the source site's Sanity dataset, without personal data).
import raw from "@/content/cms.json";

import type { Locale } from "./routes";
export type { Locale };
export const LOCALES: Locale[] = ["es", "en"];

type I18nValue = { language: string; value: string };
export type I18n = I18nValue[] | undefined;

export type Ref = { _ref: string };
export type Photo = { asset?: Ref; alt?: I18n };

// Loose document type: the snapshot is heterogeneous JSON.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Doc = Record<string, any> & { _id: string; _type: string };

const DOCS = raw as unknown as Doc[];
const BY_ID = new Map(DOCS.map((d) => [d._id, d]));

export function all(type: string): Doc[] {
  return DOCS.filter((d) => d._type === type);
}

export function byId<T extends Doc = Doc>(id: string | undefined): T | undefined {
  return id ? (BY_ID.get(id) as T | undefined) : undefined;
}

export function deref<T extends Doc = Doc>(ref: Ref | undefined): T | undefined {
  return byId<T>(ref?._ref);
}

/** Localized string with Spanish fallback. */
export function t(value: I18n | string | undefined, locale: Locale): string {
  if (!value) return "";
  if (typeof value === "string") return value;
  return value.find((v) => v.language === locale)?.value ?? value.find((v) => v.language === "es")?.value ?? "";
}

export type ImageInfo = { src: string; width: number; height: number };

/** Sanity asset ref (image-<hash>-<w>x<h>-<ext>) → local file in /public. */
export function image(photo: Photo | Ref | undefined): ImageInfo | undefined {
  const ref = photo && ("asset" in photo ? photo.asset?._ref : (photo as Ref)._ref);
  const m = ref?.match(/^image-([0-9a-f]+)-(\d+)x(\d+)-(\w+)$/);
  if (!m) return undefined;
  const [, hash, w, h, ext] = m;
  return { src: `/sites/bombaybabu/cms/${hash}-${w}x${h}.${ext}`, width: Number(w), height: Number(h) };
}

export function alt(photo: Photo | undefined, locale: Locale, fallback = ""): string {
  return t(photo?.alt, locale) || fallback;
}

/* ---------- Domain helpers ---------- */

export function siteSettings(): Doc {
  return byId("siteSettings")!;
}

export function homePage(): Doc {
  return byId("homePage")!;
}

export function restaurants(): Doc[] {
  return all("restaurant").sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}

export function restaurantBySlug(slug: string): Doc | undefined {
  return all("restaurant").find((r) => r.slug?.current === slug);
}

export function menus(): Doc[] {
  return all("menu").sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}

/** Menu slug in the given locale (Spanish slug or slugEn). */
export function menuSlug(menu: Doc, locale: Locale): string {
  return locale === "en" ? (menu.slugEn as string) ?? menu.slug.current : menu.slug.current;
}

export function menuBySlug(slug: string, locale: Locale): Doc | undefined {
  return menus().find((m) => menuSlug(m, locale) === slug);
}

export function page(slug: string): Doc | undefined {
  return all("page").find((p) => p.slug?.current === slug);
}

export function offers(): Doc[] {
  return all("offer");
}

/** The source shows prices as "1,20 €" in both languages. */
export function formatPrice(n: number | undefined): string {
  if (n === undefined || n === null) return "";
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 2,
  }).format(n);
}
