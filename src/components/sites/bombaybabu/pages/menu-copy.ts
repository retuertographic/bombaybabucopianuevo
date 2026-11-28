// UI strings for the menus section (cartas), copied from the source pages in both languages.
// Client-safe: no CMS imports.
import type { Locale } from "@/lib/routes";

/** Canonical allergen order (EU list, as shown in the source legend and chips). */
export const ALLERGEN_ORDER = [
  "apio",
  "gluten",
  "crustaceos",
  "huevos",
  "pescado",
  "altramuces",
  "leche",
  "moluscos",
  "mostaza",
  "frutos-secos",
  "cacahuetes",
  "sesamo",
  "soja",
  "sulfitos",
] as const;

const ALLERGENS: Record<Locale, Record<string, string>> = {
  es: {
    apio: "Apio",
    gluten: "Gluten",
    crustaceos: "Crustáceos",
    huevos: "Huevos",
    pescado: "Pescado",
    altramuces: "Lupino",
    leche: "Leche",
    moluscos: "Moluscos",
    mostaza: "Mostaza",
    "frutos-secos": "Frutos secos",
    cacahuetes: "Cacahuetes",
    sesamo: "Sésamo",
    soja: "Soja",
    sulfitos: "Dióxido de azufre",
  },
  en: {
    apio: "Celery",
    gluten: "Gluten",
    crustaceos: "Crustaceans",
    huevos: "Eggs",
    pescado: "Fish",
    altramuces: "Lupin",
    leche: "Milk",
    moluscos: "Mollusc",
    mostaza: "Mustard",
    "frutos-secos": "Nuts",
    cacahuetes: "Peanuts",
    sesamo: "Sesame",
    soja: "Soya",
    sulfitos: "Sulphur dioxide",
  },
};

export function allergenLabel(id: string, locale: Locale): string {
  return ALLERGENS[locale][id] ?? id;
}

/** Spice scale: level names and the short label shown under each. */
export const SPICE_NAMES = ["Mild", "Medium", "Madras", "Vindaloo", "Phall"];
const SPICE_TEXT: Record<Locale, string[]> = {
  es: ["No pica", "Medio", "Picante", "Muy picante", "Extra picante"],
  en: ["Not hot", "A little", "Hot", "Very hot", "Extreme"],
};
export function spiceScaleText(level: number, locale: Locale): string {
  return SPICE_TEXT[locale][level] ?? "";
}
/**
 * Label next to the chillies on a dish (source behaviour): Spanish uses the short description,
 * English the level name, and every level from 2 up reads "Picante" / "Madras".
 */
export function dishSpiceLabel(level: number, locale: Locale): string {
  const l = Math.min(level, 2);
  return locale === "es" ? SPICE_TEXT.es[l] : SPICE_NAMES[l];
}

export const COPY = {
  es: {
    featuredMenu: "Carta destacada",
    newBadge: "Novedad",
    menusNav: "Cartas y menús",
    sectionsNav: "Secciones de esta carta",
    view: "Vista",
    viewPhotos: "Vista con fotos",
    viewList: "Vista en lista",
    seeDetails: "ver ficha",
    contains: "Contiene:",
    vegan: "Vegano",
    vegetarian: "Vegetariano",
    vegetarianOption: "Opción vegetariana",
    prevDish: "Plato anterior",
    nextDish: "Plato siguiente",
    close: "Cerrar",
    spiceTitle: "Escala de picante",
    spiceIntro: "El nivel se elige plato a plato al pedir. Los platos con picante fijo lo llevan marcado en su ficha.",
    allergensTitle: "Alérgenos, plato a plato",
    allergensIntro:
      "Cada plato lleva marcados los alérgenos que contiene. Cocinamos todo en la misma cocina y no podemos descartar trazas: si tienes una alergia grave, dilo al reservar y al sentarte.",
    faqTitle: "Preguntas frecuentes",
    priceTitle: "Precio y reserva",
    priceBooking: "Se pide con reserva previa, para toda la mesa.",
    priceEverywhere: "En los ocho restaurantes.",
    adult: "adulto",
    child: "niño",
    bookNow: "Reservar ahora",
    yourRestaurant: "Tu restaurante",
    home: "Inicio",
    menus: "Cartas",
  },
  en: {
    featuredMenu: "Featured menu",
    newBadge: "New",
    menusNav: "Menus",
    sectionsNav: "Sections of this menu",
    view: "View",
    viewPhotos: "View with photos",
    viewList: "List view",
    seeDetails: "see details",
    contains: "Contains:",
    vegan: "Vegan",
    vegetarian: "Vegetarian",
    vegetarianOption: "Vegetarian option",
    prevDish: "Previous dish",
    nextDish: "Next dish",
    close: "Close",
    spiceTitle: "Spice scale",
    spiceIntro: "Heat is chosen dish by dish when ordering. Dishes with a fixed heat level show it on their card.",
    allergensTitle: "Allergens, dish by dish",
    allergensIntro:
      "Every dish is marked with the allergens it contains. Everything is cooked in one kitchen and we cannot rule out traces: if you have a severe allergy, tell us when you book and again when you sit down.",
    faqTitle: "Frequently asked",
    priceTitle: "Price and booking",
    priceBooking: "Booked in advance, for the whole table.",
    priceEverywhere: "At all eight restaurants.",
    adult: "adult",
    child: "child",
    bookNow: "Book now",
    yourRestaurant: "Your restaurant",
    home: "Home",
    menus: "Menus",
  },
} satisfies Record<Locale, Record<string, string>>;

export type MenuCopy = (typeof COPY)["es"];

const MONTHS: Record<Locale, string[]> = {
  es: [
    "enero",
    "febrero",
    "marzo",
    "abril",
    "mayo",
    "junio",
    "julio",
    "agosto",
    "septiembre",
    "octubre",
    "noviembre",
    "diciembre",
  ],
  en: [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ],
};

export type Season = { fromDay: number; fromMonth: number; toDay: number; toMonth: number };

/** "Del 1 al 25 de diciembre" / "December 1–25" (source wording). */
export function seasonText(s: Season, locale: Locale): string {
  const fm = MONTHS[locale][s.fromMonth - 1];
  const tm = MONTHS[locale][s.toMonth - 1];
  if (locale === "es") {
    return s.fromMonth === s.toMonth
      ? `Del ${s.fromDay} al ${s.toDay} de ${tm}`
      : `Del ${s.fromDay} de ${fm} al ${s.toDay} de ${tm}`;
  }
  return s.fromMonth === s.toMonth ? `${tm} ${s.fromDay}–${s.toDay}` : `${fm} ${s.fromDay}–${tm} ${s.toDay}`;
}

type L = Record<Locale, string>;

/**
 * Text for the curry proteins and the biryanis built from them. The CMS only stores the
 * protein and its prices; the source page writes these lines itself.
 */
export const PROTEIN_TEXT: Record<string, { curry: L; biryaniName: L; biryani: L; allergens?: string[] }> = {
  pescado: {
    curry: { es: "Cualquier salsa de curry con filetes de pescado.", en: "Any curry sauce with fish fillets." },
    biryaniName: { es: "Biryani con filetes de pescado", en: "Biryani with fish fillets" },
    biryani: {
      es: "Arroz basmati salteado con filetes de pescado y especias.",
      en: "Basmati rice stir-fried with fish fillets and spices.",
    },
  },
  verduras: {
    curry: { es: "Cualquier salsa de curry con verduras mixtas.", en: "Any curry sauce with mixed vegetables." },
    biryaniName: { es: "Biryani con verduras mixtas", en: "Biryani with mixed vegetables" },
    biryani: {
      es: "Arroz basmati salteado con verduras mixtas y especias.",
      en: "Basmati rice stir-fried with mixed vegetables and spices.",
    },
  },
  pollo: {
    curry: { es: "Cualquier salsa de curry con pollo.", en: "Any curry sauce with chicken." },
    biryaniName: { es: "Biryani con pollo", en: "Biryani with chicken" },
    biryani: {
      es: "Arroz basmati salteado con trozos de pollo y especias.",
      en: "Basmati rice stir-fried with pieces of chicken and spices.",
    },
  },
  cordero: {
    curry: { es: "Cualquier salsa de curry con cordero.", en: "Any curry sauce with lamb." },
    biryaniName: { es: "Biryani con cordero", en: "Biryani with lamb" },
    biryani: {
      es: "Arroz basmati salteado con trozos de cordero y especias.",
      en: "Basmati rice stir-fried with pieces of lamb and spices.",
    },
  },
  "pollo-tikka": {
    allergens: ["leche"],
    curry: { es: "Cualquier salsa de curry con pollo tikka.", en: "Any curry sauce with chicken tikka." },
    biryaniName: { es: "Biryani con pollo tikka", en: "Biryani with chicken tikka" },
    biryani: {
      es: "Arroz basmati salteado con pollo tikka marinado y hecho en el tandoor.",
      en: "Basmati rice stir-fried with marinated, tandoor-cooked chicken tikka.",
    },
  },
  "cordero-tikka": {
    allergens: ["leche"],
    curry: { es: "Cualquier salsa de curry con cordero tikka.", en: "Any curry sauce with lamb tikka." },
    biryaniName: { es: "Biryani con cordero tikka", en: "Biryani with lamb tikka" },
    biryani: {
      es: "Arroz basmati salteado con cordero tikka marinado y hecho en el tandoor.",
      en: "Basmati rice stir-fried with marinated, tandoor-cooked lamb tikka.",
    },
  },
  gambas: {
    allergens: ["crustaceos"],
    curry: { es: "Cualquier salsa de curry con gambas.", en: "Any curry sauce with prawns." },
    biryaniName: { es: "Biryani con gambas", en: "Biryani with prawns" },
    biryani: {
      es: "Arroz basmati salteado con gambas y especias.",
      en: "Basmati rice stir-fried with prawns and spices.",
    },
  },
  paneer: {
    allergens: ["leche"],
    curry: { es: "Cualquier salsa de curry con paneer tikka.", en: "Any curry sauce with paneer tikka." },
    biryaniName: { es: "Biryani con paneer tikka", en: "Biryani with paneer tikka" },
    biryani: {
      es: "Arroz basmati salteado con paneer tikka, queso fresco indio marinado. Vegetariano.",
      en: "Basmati rice stir-fried with paneer tikka, marinated fresh Indian cheese. Vegetarian.",
    },
  },
  langostinos: {
    allergens: ["crustaceos"],
    curry: { es: "Cualquier salsa de curry con langostinos.", en: "Any curry sauce with king prawns." },
    biryaniName: { es: "Biryani con langostinos", en: "Biryani with king prawns" },
    biryani: {
      es: "Arroz basmati salteado con langostinos y especias.",
      en: "Basmati rice stir-fried with king prawns and spices.",
    },
  },
  soja: {
    curry: { es: "Cualquier salsa de curry con carne de soja.", en: "Any curry sauce with soy meat." },
    biryaniName: { es: "Biryani con carne de soja", en: "Biryani with soy meat" },
    biryani: {
      es: "Arroz basmati salteado con carne de soja y especias. Vegano.",
      en: "Basmati rice stir-fried with soy meat and spices. Vegan.",
    },
  },
  especial: {
    allergens: ["crustaceos", "leche"],
    curry: {
      es: "Cualquier salsa con pollo, cordero tikka y gambas.",
      en: "Any sauce with chicken, lamb tikka and prawns.",
    },
    biryaniName: { es: "Biryani Especial", en: "Special Biryani" },
    biryani: {
      es: "Arroz basmati salteado con pollo, cordero tikka y gambas.",
      en: "Basmati rice stir-fried with chicken, lamb tikka and prawns.",
    },
  },
};

/** Section ids the source gives the four courses of a set menu. */
export const COURSE_IDS = ["entrantes", "principal", "acompanamientos", "postre"];
