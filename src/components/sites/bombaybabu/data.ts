import "server-only";
// Serializable data shared by the client-side chrome (header, picker, footer).
import { image, restaurants, type Locale, t, menus, menuSlug } from "@/lib/cms";

export { LOGO } from "./constants";

export type Accent = { bg: string; hover: string; fg: string; light: string };

export type RestaurantSummary = {
  slug: string;
  short: string;
  name: string;
  area: string;
  town: string;
  image: string;
  accent: Accent;
  lat: number;
  lng: number;
  /** WhatsApp number (restaurant mobile) in international format, e.g. 34606549534. */
  whatsapp: string;
};

export const RESTAURANTS: RestaurantSummary[] = restaurants().map((r) => ({
  slug: r.slug.current,
  short: r.area,
  name: r.name,
  area: r.area,
  town: r.town,
  image: image(r.photo ?? r.heroPhoto)?.src ?? "",
  accent: r.accent,
  lat: r.location?.lat ?? 0,
  lng: r.location?.lng ?? 0,
  whatsapp: r.mobile ? `34${String(r.mobile).replace(/\D/g, "")}` : "",
}));

export const DEFAULT_RESTAURANT = restaurants().find((r) => r.isDefault)?.slug.current ?? RESTAURANTS[0].slug;

/** Menus listed in the footer, in the source's order. */
const FOOTER_MENU_ORDER = ["principal", "bebidas", "kebabs", "infantil", "vegano", "sin-gluten"];
export function footerMenus(locale: Locale) {
  return FOOTER_MENU_ORDER.map((s) => menus().find((m) => m.slug.current === s)!).map((m) => ({
    id: m._id as string,
    slug: menuSlug(m, locale),
    label: t(m.name, locale),
  }));
}

export const SOCIAL = [
  { name: "Instagram", href: "https://www.instagram.com/bombaybabutenerife/" },
  { name: "Facebook", href: "https://www.facebook.com/bombaybabutenerife/" },
  { name: "TikTok", href: "https://www.tiktok.com/@bombaybaburestaurante" },
  { name: "YouTube", href: "https://www.youtube.com/channel/UCZyZOKX7wfdFafZ__e7S_Kw" },
] as const;
