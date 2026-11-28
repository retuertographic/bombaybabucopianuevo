// Serialisable view models passed from the menu pages (server) to their client components.

export type DishView = {
  /** Unique within the page (used as React key). */
  key: string;
  /** CMS slug, used by the `?dish=<slug>` deep link. */
  slug: string;
  name: string;
  description: string;
  /** Formatted price ("13,50 €") or free price text ("Botella 18 € · copa 4,50 €"). */
  price?: string;
  image?: { src: string; alt: string };
  /** Small grey lines under the description: note, "Vegano", "Opción vegetariana"… */
  labels: string[];
  /** 0–4, omitted when the dish has no fixed heat or the menu hides it. */
  spice?: number;
  /** Allergen ids in canonical order. */
  allergens: string[];
};

export type SectionView = {
  id: string;
  title: string;
  intro: string;
  dishes: DishView[];
};

export type MenuPill = { href: string; label: string; active: boolean; badge: boolean };

export type PriceRow = { label: string; adult: string; child?: string };
