// Route table for both languages, mirroring the source site's URLs.
// Kept free of CMS imports so it can be used in client components.
export type Locale = "es" | "en";

/** Spanish menu slug → English menu slug (from the CMS `slugEn` field). */
export const MENU_SLUGS: Record<string, string> = {
  principal: "main",
  bebidas: "drinks",
  infantil: "kids",
  kebabs: "kebabs",
  vegano: "vegan",
  "sin-gluten": "gluten-free",
  grupos: "groups",
  empresas: "corporate",
  navidad: "christmas",
  nochevieja: "new-years-eve",
};
const MENU_SLUGS_ES = Object.fromEntries(Object.entries(MENU_SLUGS).map(([es, en]) => [en, es]));

export type RouteKey =
  | "home"
  | "menus"
  | "menu"
  | "restaurants"
  | "restaurant"
  | "offers"
  | "book"
  | "order"
  | "giftCard"
  | "about"
  | "contact"
  | "halal"
  | "legal"
  | "terms"
  | "privacy"
  | "cookies";

const STATIC: Record<Exclude<RouteKey, "menu" | "restaurant" | "offers">, Record<Locale, string>> = {
  home: { es: "/", en: "/en" },
  menus: { es: "/cartas", en: "/en/menus" },
  restaurants: { es: "/restaurantes", en: "/en/restaurants" },
  book: { es: "/reservar", en: "/en/book" },
  order: { es: "/pedir", en: "/en/order" },
  giftCard: { es: "/cupon", en: "/en/gift-card" },
  about: { es: "/nosotros", en: "/en/about" },
  contact: { es: "/contacto", en: "/en/contact" },
  halal: { es: "/halal", en: "/en/halal" },
  legal: { es: "/legal", en: "/en/legal" },
  terms: { es: "/terminos", en: "/en/terms" },
  privacy: { es: "/privacidad", en: "/en/privacy" },
  cookies: { es: "/cookies", en: "/en/cookies" },
};

/** Page slug in the CMS ("page" documents use the Spanish slug). */
export const PAGE_SLUG: Partial<Record<RouteKey, string>> = {
  menus: "cartas",
  restaurants: "restaurantes",
  book: "reservar",
  order: "pedir",
  giftCard: "cupon",
  about: "nosotros",
  contact: "contacto",
  halal: "halal",
  legal: "legal",
  terms: "terminos",
  privacy: "privacidad",
  cookies: "cookies",
};

export function href(key: RouteKey, locale: Locale, param?: string): string {
  switch (key) {
    case "menu": {
      // param: Spanish menu slug (or menu id "menu-<slug>")
      const es = (param ?? "").replace(/^menu-/, "");
      return locale === "es" ? `/carta/${es}` : `/en/menu/${MENU_SLUGS[es] ?? es}`;
    }
    case "restaurant":
      return locale === "es" ? `/restaurantes/${param}` : `/en/restaurants/${param}`;
    case "offers":
      return locale === "es" ? `/restaurantes/${param}/promociones` : `/en/restaurants/${param}/offers`;
    default:
      return STATIC[key][locale];
  }
}

/** The equivalent URL in the other language (used by the language switcher). */
export function alternate(pathname: string, to: Locale): string {
  const from: Locale = pathname === "/en" || pathname.startsWith("/en/") ? "en" : "es";
  if (from === to) return pathname;
  for (const key of Object.keys(STATIC) as (keyof typeof STATIC)[]) {
    if (STATIC[key][from] === pathname) return STATIC[key][to];
  }
  const parts = pathname.split("/").filter(Boolean);
  if (from === "en") parts.shift();
  // booking confirmation and gift-card payment error sub-pages
  const SUB: Record<Locale, string[]> = { es: ["reservar", "confirmada"], en: ["book", "confirmed"] };
  if (parts[0] === SUB[from][0] && parts[1] === SUB[from][1] && parts[2]) {
    return to === "es" ? `/reservar/confirmada/${parts[2]}` : `/en/book/confirmed/${parts[2]}`;
  }
  if ((from === "es" && parts[0] === "cupon" && parts[1] === "error") || (from === "en" && parts[0] === "gift-card" && parts[1] === "error")) {
    return to === "es" ? "/cupon/error" : "/en/gift-card/error";
  }
  // menu
  if ((from === "es" && parts[0] === "carta") || (from === "en" && parts[0] === "menu")) {
    const es = from === "es" ? parts[1] : MENU_SLUGS_ES[parts[1] ?? ""];
    return es && MENU_SLUGS[es] ? href("menu", to, es) : href("menus", to);
  }
  if ((from === "es" && parts[0] === "restaurantes") || (from === "en" && parts[0] === "restaurants")) {
    if (parts[2]) return href("offers", to, parts[1]);
    if (parts[1]) return href("restaurant", to, parts[1]);
  }
  return href("home", to);
}

export function localeFromPath(pathname: string): Locale {
  return pathname === "/en" || pathname.startsWith("/en/") ? "en" : "es";
}
