import { cn } from "@/lib/utils";
import { alt, image, t, type Doc, type Locale } from "@/lib/cms";
import { href } from "@/lib/routes";
import { FillImage, IMAGE_BG, SiteLink, btn } from "../ui";
import { restaurantOffers } from "./restaurant-data";

export const OFFERS_COPY = {
  es: {
    title: (name: string) => `Promociones en ${name}`,
    lead: "Lo que hay ahora mismo en este restaurante. Cuando cambie, esta página cambia con ello.",
    when: "Cuándo: ",
    emptyLead: "Ahora mismo no tenemos ninguna promoción en este restaurante.",
    emptyText:
      "Las promociones van cambiando y no siempre coinciden en los ocho restaurantes. Mira las de los demás, o vuelve por aquí en unos días.",
    emptyCta: "Ver nuestros restaurantes",
    metaTitle: (area: string) => `Promociones en ${area}`,
    metaDesc: (name: string, titles: string) => `Promociones vigentes en ${name}: ${titles}. Condiciones y horarios.`,
    metaEmpty: (name: string) =>
      `Ahora mismo no hay promociones en ${name}. Consulta las de nuestros otros restaurantes.`,
    home: "Inicio",
    restaurants: "Restaurantes",
    offers: "Promociones",
  },
  en: {
    title: (name: string) => `Offers at ${name}`,
    lead: "What is on right now at this restaurant. When it changes, this page changes with it.",
    when: "When: ",
    emptyLead: "We have no offers at this restaurant right now.",
    emptyText:
      "Offers change over time and are not always the same at all eight restaurants. Take a look at the others, or come back in a few days.",
    emptyCta: "See our restaurants",
    metaTitle: (area: string) => `Offers in ${area}`,
    metaDesc: (name: string, titles: string) => `Current offers at ${name}: ${titles}. Conditions and times.`,
    metaEmpty: (name: string) => `There are no offers at ${name} right now. Check our other restaurants.`,
    home: "Home",
    restaurants: "Restaurants",
    offers: "Offers",
  },
};

const SITE = "https://bombaybabu.com";

export function offersMeta(r: Doc, locale: Locale): { title: string; description: string } {
  const c = OFFERS_COPY[locale];
  const list = restaurantOffers(r);
  return {
    title: c.metaTitle(r.area),
    description: list.length
      ? c.metaDesc(r.name, list.map((o) => t(o.title, locale)).join(", "))
      : c.metaEmpty(r.name),
  };
}

const CARD = "rounded-card border border-arena-800 bg-arena-900 transition-[transform,border-color,box-shadow] duration-300";

export function RestaurantOffers({ restaurant: r, locale }: { restaurant: Doc; locale: Locale }) {
  const c = OFFERS_COPY[locale];
  const slug = r.slug.current as string;
  const list = restaurantOffers(r);
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: c.home, item: `${SITE}${href("home", locale)}` },
      { "@type": "ListItem", position: 2, name: c.restaurants, item: `${SITE}${href("restaurants", locale)}` },
      { "@type": "ListItem", position: 3, name: r.area, item: `${SITE}${href("restaurant", locale, slug)}` },
      { "@type": "ListItem", position: 4, name: c.offers },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />
      <section className="py-6 md:py-28">
        <div className="container-bb">
          <h1 className="mb-4 text-2xl leading-[1.1] md:text-[52px] md:leading-[1.06]">{c.title(r.name)}</h1>
          <p className="text-base text-arena-500 md:text-lg">{list.length ? c.lead : c.emptyLead}</p>
          {list.length ? (
            <ul className="mt-10 flex flex-col gap-5">
              {list.map((o) => {
                const img = image(o.photo);
                const details = t(o.details, locale)
                  .split("\n")
                  .map((s) => s.trim())
                  .filter(Boolean);
                const schedule = t(o.schedule, locale);
                const price = t(o.price, locale);
                const terms = t(o.terms, locale);
                return (
                  <li key={o._id}>
                    <div className={cn(CARD, "grid overflow-hidden sm:min-h-72 sm:grid-cols-2")}>
                      <div className={cn(IMAGE_BG, "relative max-sm:aspect-video sm:h-full")}>
                        {img && (
                          <FillImage
                            src={img.src}
                            alt={alt(o.photo, locale, t(o.title, locale))}
                            sizes="(min-width: 640px) 50vw, 100vw"
                          />
                        )}
                      </div>
                      <div className="flex flex-col justify-center p-6 md:p-8">
                        <h2 className="mb-2 text-lg md:text-xl">{t(o.title, locale)}</h2>
                        <p className="text-base text-arena-500">{t(o.text, locale)}</p>
                        {schedule && (
                          <p className="mt-4 text-base">
                            <span className="text-arena-650">{c.when}</span>
                            {schedule}
                          </p>
                        )}
                        {details.length > 0 && (
                          <ul className="mt-3 flex flex-col gap-1.5">
                            {details.map((d) => (
                              <li key={d} className="flex gap-2.5 text-base text-arena-500">
                                <span aria-hidden="true" className="mt-2.5 h-1 w-1 shrink-0 rounded-pill bg-accent-light" />
                                {d}
                              </li>
                            ))}
                          </ul>
                        )}
                        {price && <p className="mt-5 font-display text-2xl text-arena-50 md:text-3xl">{price}</p>}
                        {terms && <p className="mt-3 text-sm text-arena-650">{terms}</p>}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className={cn(CARD, "mt-10 max-w-xl p-7 text-center md:p-8")}>
              <p className="text-base text-arena-500 md:text-lg">{c.emptyText}</p>
              <div className="mt-6">
                <SiteLink href={href("restaurants", locale)} className={cn(btn.outline, "max-sm:w-full")}>
                  {c.emptyCta}
                </SiteLink>
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
