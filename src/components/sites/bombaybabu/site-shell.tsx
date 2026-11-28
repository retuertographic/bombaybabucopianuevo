import { byId, deref, homePage, image, menus, type Locale } from "@/lib/cms";
import { href } from "@/lib/routes";
import { DEFAULT_RESTAURANT, RESTAURANTS } from "./data";
import { CookieBanner, LocationPicker } from "./dialogs";
import { Footer } from "./footer";
import { MobileDock } from "./mobile-dock";
import { Header, type FeaturedDishProps } from "./header";
import { RevealObserver } from "./reveal";
import { SiteStateProvider } from "./site-state";

/** Link to a dish inside its menu, e.g. /carta/principal?dish=butter-masala#curry */
export function dishHref(itemId: string, locale: Locale): string {
  const kind = byId(itemId)?.kind;
  for (const m of menus()) {
    for (const c of m.categories ?? []) {
      // Sauces live in the "curry" category and proteins in "proteinas" (listed implicitly).
      const implicit =
        (c.kind === "curry" && kind === "salsa" && (!c.sauces?.length || c.sauces.some((r: { _ref: string }) => r._ref === itemId))) ||
        (c.kind === "proteinas" && kind === "proteina");
      if (implicit || (c.dishes ?? []).some((d: { _ref: string }) => d._ref === itemId)) {
        const slug = itemId.replace(/^item-/, "");
        return `${href("menu", locale, m.slug.current)}?dish=${slug}#${c.slug.current}`;
      }
    }
  }
  return href("menus", locale);
}

export function featuredDish(locale: Locale): FeaturedDishProps & { text: string } {
  const home = homePage();
  const dish = deref(home.featuredDish?.dish);
  return {
    href: dish ? dishHref(dish._id, locale) : href("menus", locale),
    image: image(dish?.photo)?.src ?? "",
    title: dish?.name ?? "",
    text: "",
  };
}

/** Header, footer, dialogs and global state shared by every page. */
export function SiteShell({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  return (
    <SiteStateProvider locale={locale} restaurants={RESTAURANTS} defaultRestaurant={DEFAULT_RESTAURANT}>
      <div className="flex min-h-screen flex-col">
        <main className="flex-1">
          <Header featured={featuredDish(locale)} />
          {children}
        </main>
        <Footer locale={locale} />
      </div>
      <MobileDock />
      <CookieBanner />
      <LocationPicker />
      <RevealObserver />
    </SiteStateProvider>
  );
}
