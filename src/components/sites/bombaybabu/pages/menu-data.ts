import "server-only";
// Builds the serialisable view models for the menu pages from the CMS snapshot.
import { all, alt, deref, formatPrice, image, menus, menuSlug, t, type Doc, type Locale, type Ref } from "@/lib/cms";
import { href } from "@/lib/routes";
import { ALLERGEN_ORDER, COPY, COURSE_IDS, PROTEIN_TEXT, seasonText } from "./menu-copy";
import type { DishView, MenuPill, PriceRow, SectionView } from "./menu-types";

export const SITE = "https://bombaybabu.com";

export function isSetMenu(menu: Doc): boolean {
  return menu.kind === "menu";
}

/** Every menu that has a page (listed or not, e.g. the corporate menu). */
export function menuSlugs(locale: Locale): string[] {
  return menus().map((m) => menuSlug(m, locale));
}

/** Listed à-la-carte menus, in CMS order (index cards, switcher pills). */
export function listedCartas(): Doc[] {
  return menus().filter((m) => m.listed && m.kind === "carta");
}

function itemName(item: Doc, locale: Locale): string {
  return locale === "en" ? ((item.nameEn as string | undefined) ?? item.name) : item.name;
}

function sortAllergens(list: string[] | undefined): string[] {
  const order: readonly string[] = ALLERGEN_ORDER;
  return [...(list ?? [])].sort((a, b) => {
    const ia = order.indexOf(a);
    const ib = order.indexOf(b);
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
  });
}

function dishImage(item: Doc, locale: Locale, name: string): DishView["image"] {
  const img = image(item.photo);
  return img ? { src: img.src, alt: alt(item.photo, locale, name) } : undefined;
}

function dietLabel(item: Doc, locale: Locale): string[] {
  if (item.vegan) return [COPY[locale].vegan];
  if (item.vegetarian) return [COPY[locale].vegetarian];
  return [];
}

/** A dish of an à-la-carte menu. */
function cartaDish(item: Doc, locale: Locale, section: string, hide: boolean): DishView {
  const name = itemName(item, locale);
  const note = typeof item.note === "string" ? item.note : t(item.note, locale);
  const price = item.priceText ? t(item.priceText, locale) : item.price != null ? formatPrice(item.price) : undefined;
  return {
    key: `${section}-${item.slug.current}`,
    slug: item.slug.current,
    name,
    description: t(item.description, locale),
    price: price || undefined,
    image: dishImage(item, locale, name),
    labels: [...(note ? [note] : []), ...dietLabel(item, locale)],
    spice: !hide && typeof item.spiceLevel === "number" ? item.spiceLevel : undefined,
    // The source keeps allergen chips even on menus that hide the heat scale (drinks).
    allergens: sortAllergens(item.allergens),
  };
}

/** A choice inside a set-menu course: no price, heat or diet label. */
function courseDish(item: Doc, locale: Locale, section: string, vegOption: boolean): DishView {
  const name = itemName(item, locale);
  return {
    key: `${section}-${item.slug.current}`,
    slug: item.slug.current,
    name,
    description: t(item.description, locale),
    image: dishImage(item, locale, name),
    labels: vegOption ? [COPY[locale].vegetarianOption] : [],
    allergens: sortAllergens(item.allergens),
  };
}

function refs(list: Ref[] | undefined): Doc[] {
  return (list ?? []).map((r) => deref(r)).filter((d): d is Doc => Boolean(d));
}

function allProteins(by: "curryPrice" | "biryaniPrice"): Doc[] {
  return all("item")
    .filter((i) => i.kind === "proteina")
    .sort((a, b) => a[by] - b[by] || a._id.localeCompare(b._id));
}

function cartaSections(menu: Doc, locale: Locale): SectionView[] {
  const hide = Boolean(menu.hideSpiceAndAllergens);
  return (menu.categories ?? []).map((c: Doc) => {
    const id: string = c.slug.current;
    let dishes: DishView[];
    if (c.kind === "curry") {
      const sauces = c.sauces?.length
        ? refs(c.sauces)
        : all("item")
            .filter((i) => i.kind === "salsa")
            .sort((a, b) => a.name.localeCompare(b.name, "es"));
      dishes = sauces.map((s) => cartaDish(s, locale, id, hide));
    } else if (c.kind === "proteinas") {
      const list = c.proteins?.length ? refs(c.proteins) : allProteins("curryPrice");
      dishes = list.map((p) => ({
        key: `${id}-${p.slug.current}`,
        slug: p.slug.current,
        name: itemName(p, locale),
        description: PROTEIN_TEXT[p.slug.current]?.curry[locale] ?? "",
        price: formatPrice(p.curryPrice),
        labels: dietLabel(p, locale),
        allergens: sortAllergens(PROTEIN_TEXT[p.slug.current]?.allergens),
      }));
    } else if (c.kind === "biryani") {
      const list = c.proteins?.length ? refs(c.proteins) : allProteins("biryaniPrice");
      dishes = list.map((p) => {
        const txt = PROTEIN_TEXT[p.slug.current];
        return {
          key: `${id}-${p.slug.current}`,
          slug: `biryani-${p.slug.current}`,
          name: txt?.biryaniName[locale] ?? `Biryani ${itemName(p, locale)}`,
          description: txt?.biryani[locale] ?? "",
          price: formatPrice(p.biryaniPrice),
          labels: [],
          allergens: sortAllergens(txt?.allergens),
        };
      });
    } else {
      dishes = refs(c.dishes).map((d) => cartaDish(d, locale, id, hide));
    }
    return { id, title: t(c.title, locale), intro: t(c.intro, locale), dishes };
  });
}

const lowerFirst = (s: string) => (s ? s.charAt(0).toLowerCase() + s.slice(1) : s);

function courseSections(menu: Doc, locale: Locale): SectionView[] {
  return (menu.courses ?? []).map((c: Doc, i: number) => {
    const id = COURSE_IDS[i] ?? `paso-${i + 1}`;
    const sub = t(c.subtitle, locale);
    const sub2 = t(c.subtitle2, locale);
    const intro = t(c.intro, locale) || [sub, lowerFirst(sub2)].filter(Boolean).join(", ");
    return {
      id,
      title: t(c.title, locale),
      intro,
      dishes: [
        ...refs(c.options).map((d) => courseDish(d, locale, id, false)),
        ...refs(c.options2).map((d) => courseDish(d, locale, id, true)),
      ],
    };
  });
}

export function menuSections(menu: Doc, locale: Locale): SectionView[] {
  return isSetMenu(menu) ? courseSections(menu, locale) : cartaSections(menu, locale);
}

/** Switcher pills: listed cartas (the one with a badge first), plus the current set menu. */
export function menuPills(current: Doc, locale: Locale): MenuPill[] {
  const list = listedCartas();
  const ordered = [...list.filter((m) => m.badge), ...list.filter((m) => !m.badge)];
  if (!ordered.some((m) => m._id === current._id)) ordered.push(current);
  return ordered.map((m) => ({
    href: href("menu", locale, m.slug.current),
    label: t(m.name, locale),
    active: m._id === current._id,
    badge: Boolean(m.badge),
  }));
}

export function priceRows(menu: Doc, locale: Locale): PriceRow[] {
  return (menu.prices ?? []).map((p: Doc) => {
    const child =
      menu.childPrice != null
        ? formatPrice(menu.childPrice)
        : menu.childDiscount != null
          ? formatPrice(p.amount - menu.childDiscount)
          : undefined;
    return { label: t(p.label, locale), adult: formatPrice(p.amount), child };
  });
}

/** Paragraph of the "Precio y reserva" card. */
export function priceText(menu: Doc, locale: Locale): string {
  const c = COPY[locale];
  const schedule = t(menu.schedule, locale);
  let when = "";
  if (!menu.yearRound && menu.season) {
    when = seasonText(menu.season, locale) + (schedule ? `, ${lowerFirst(schedule)}` : "") + ".";
  } else if (schedule) {
    when = `${schedule}.`;
  }
  return [when, c.priceBooking, t(menu.drinks, locale), c.priceEverywhere].filter(Boolean).join(" ");
}

export function faqItems(menu: Doc, locale: Locale): { q: string; a: string }[] {
  return (menu.faq ?? []).map((f: Doc) => ({ q: t(f.question, locale), a: t(f.answer, locale) }));
}

/** schema.org Menu + FAQPage + BreadcrumbList, as the source page emits. */
export function menuJsonLd(menu: Doc, locale: Locale, sections: SectionView[]) {
  const path = href("menu", locale, menu.slug.current);
  const c = COPY[locale];
  const set = isSetMenu(menu);
  const items = new Map<string, Doc>(all("item").map((i) => [i.slug.current, i]));
  const priceNum = (s?: string) => s?.replace(/[^\d,]/g, "").replace(",", ".");
  const out: object[] = [
    {
      "@context": "https://schema.org",
      "@type": "Menu",
      "@id": `${SITE}${href("menu", "es", menu.slug.current)}#menu`,
      name: t(menu.title, locale),
      description: t(menu.text, locale),
      url: `${SITE}${path}`,
      inLanguage: locale,
      provider: { "@id": `${SITE}/#organization` },
      hasMenuSection: sections.map((s) => ({
        "@type": "MenuSection",
        name: s.title,
        description: s.intro,
        hasMenuItem: s.dishes.map((d) => {
          const img = items.get(d.slug)?.photo?.asset?._ref as string | undefined;
          const m = img?.match(/^image-([0-9a-f]+)-(\d+x\d+)-(\w+)$/);
          const p = priceNum(d.price);
          return {
            "@type": "MenuItem",
            name: d.name,
            description: d.description,
            ...(m ? { image: `${SITE}/sites/bombaybabu/cms/${m[1]}-${m[2]}.${m[3]}` } : {}),
            ...(!set && p && /^\d+(\.\d+)?$/.test(p)
              ? { offers: { "@type": "Offer", price: Number(p).toFixed(2), priceCurrency: "EUR" } }
              : {}),
          };
        }),
      })),
      ...(set
        ? {
            offers: (menu.prices ?? []).map((p: Doc) => ({
              "@type": "Offer",
              name: t(p.label, locale),
              price: Number(p.amount).toFixed(2),
              priceCurrency: "EUR",
            })),
          }
        : {}),
    },
  ];
  const faq = faqItems(menu, locale);
  if (faq.length) {
    out.push({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faq.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    });
  }
  out.push({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: c.home,
        item: `${SITE}${href("home", locale) === "/" ? "/" : href("home", locale)}`,
      },
      { "@type": "ListItem", position: 2, name: c.menus, item: `${SITE}${href("menus", locale)}` },
      { "@type": "ListItem", position: 3, name: t(menu.name, locale) },
    ],
  });
  return out;
}
