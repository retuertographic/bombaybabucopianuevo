import { cn } from "@/lib/utils";
import { alt, deref, image, page, siteSettings, t, type Doc, type Locale } from "@/lib/cms";
import { href } from "@/lib/routes";
import { featuredDish } from "../site-shell";
import { PageRestaurant } from "../site-state";
import { ReviewsCarousel, type ReviewItem } from "../reviews-carousel";
import { FillImage, HoverArrow, IMAGE_BG, SiteLink } from "../ui";
import { OpenStatus, RestaurantMap } from "./restaurant-client";
import { ClockIcon, MapPinIcon, PhoneIcon, PlusIcon, WhatsAppIcon } from "./restaurant-icons";
import { formatPhone, hoursText, phoneDigits, restaurantOffers } from "./restaurant-data";

const COPY = {
  es: {
    book: "Reservar mesa",
    order: "Pedir a domicilio",
    menus: "Cartas y menús",
    intro: (name: string, area: string, town: string, o: string, c: string) =>
      `${name} es un restaurante de cocina del norte de la India en ${area} (${town}), Tenerife. Abre todos los días de ${o} a ${c}.`,
    findUs: "Cómo encontrarnos",
    address: "Dirección",
    phone: "Teléfono",
    hours: "Horario",
    featured: "Plato destacado",
    offer: "Promoción",
    whatToEat: (area: string) => `Qué se come en ${area}`,
    featuredMenu: "Carta destacada",
    novelty: "Novedad",
    reviewsTitle: (area: string) => `Lo que cuentan en ${area}`,
    reviewsLead: "Reseñas reales de la ficha de Google de este restaurante.",
    faq: "Preguntas frecuentes",
    home: "Inicio",
    restaurants: "Restaurantes",
  },
  en: {
    book: "Book a table",
    order: "Order delivery",
    menus: "Menus",
    intro: (name: string, area: string, town: string, o: string, c: string) =>
      `${name} is a North Indian restaurant in ${area} (${town}), Tenerife. Open every day from ${o} to ${c}.`,
    findUs: "How to find us",
    address: "Address",
    phone: "Phone",
    hours: "Opening hours",
    featured: "Featured dish",
    offer: "Offer",
    whatToEat: (area: string) => `What to eat in ${area}`,
    featuredMenu: "Featured menu",
    novelty: "New",
    reviewsTitle: (area: string) => `What people say in ${area}`,
    reviewsLead: "Real reviews from this restaurant’s Google listing.",
    faq: "Frequently asked questions",
    home: "Home",
    restaurants: "Restaurants",
  },
};

const SECTION = "py-6 md:py-28 pt-0";
const H2 = "mb-4 text-2xl md:text-[46px] md:leading-[1.06]";
const CARD_LINK =
  "group relative block overflow-hidden rounded-card border border-arena-800 no-underline! transition-[border-color,transform,box-shadow] duration-300 hover:-translate-y-1 hover:border-accent-light/60 hover:shadow-[0_18px_40px_-20px_rgba(0,0,0,.7)]";
const LINK = "text-accent-light hover:text-ambar-500";
/** Production domain used by the source's structured data. */
const SITE = "https://bombaybabu.com";

function PhotoCard({
  link,
  img,
  imgAlt,
  sizes,
  className,
  children,
}: {
  link: string;
  img?: string;
  imgAlt: string;
  sizes: string;
  className: string;
  children: React.ReactNode;
}) {
  return (
    <SiteLink href={link} className={cn(CARD_LINK, className)}>
      <div className={cn(IMAGE_BG, "absolute inset-0 transition-transform duration-500 group-hover:scale-[1.03]")}>
        {img && <FillImage src={img} alt={imgAlt} sizes={sizes} />}
      </div>
      <div className="absolute inset-x-0 bottom-0 h-3/5 scrim-card" />
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-6 md:p-8">
        <div className="min-w-0">{children}</div>
        <HoverArrow />
      </div>
    </SiteLink>
  );
}

function InfoRow({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-3.5 border-b border-arena-800/70 py-4 last:border-0">
      <span className="mt-0.5 shrink-0 text-accent-light">{icon}</span>
      <div>
        <p className="font-semibold">{label}</p>
        <p className="text-base text-arena-500">{children}</p>
      </div>
    </div>
  );
}

/** Reviews in the visitor's language first; undated ones first, then newest first. */
function sortedReviews(r: Doc, locale: Locale): ReviewItem[] {
  const docs = ((r.reviews ?? []) as { _ref: string }[]).map((ref) => deref(ref)).filter(Boolean) as Doc[];
  const rank = (d: Doc) => (d.language === locale ? 0 : 1);
  return docs
    .map((d, i) => ({ d, i }))
    .sort((a, b) => {
      if (rank(a.d) !== rank(b.d)) return rank(a.d) - rank(b.d);
      const da = a.d.date as string | undefined;
      const db = b.d.date as string | undefined;
      if (!da !== !db) return da ? 1 : -1;
      if (da && db && da !== db) return da < db ? 1 : -1;
      return a.i - b.i;
    })
    .map(({ d }) => ({ name: d.author, place: r.area, text: d.text, rating: d.rating ?? 5 }));
}

function jsonLd(r: Doc, locale: Locale, faq: { q: string; a: string }[]) {
  const c = COPY[locale];
  const slug = r.slug.current as string;
  const url = `${SITE}${href("restaurant", locale, slug)}`;
  const menus = ((r.menus ?? []) as { _ref: string }[]).map((m) => `${SITE}${href("menu", locale, m._ref)}`);
  const img = image(r.heroPhoto ?? r.photo);
  const { opens, closes } = r.openingHours ?? {};
  return [
    {
      "@context": "https://schema.org",
      "@type": "Restaurant",
      "@id": `${url}#restaurant`,
      name: r.name,
      image: img ? `${SITE}${img.src}` : undefined,
      servesCuisine: "Indian",
      telephone: `+34${phoneDigits(r.phone)}`,
      url,
      hasMenu: menus,
      acceptsReservations: `${SITE}${href("book", locale)}`,
      potentialAction: { "@type": "ReserveAction", target: `${SITE}${href("book", locale)}` },
      address: {
        "@type": "PostalAddress",
        streetAddress: r.address,
        addressLocality: r.town,
        addressRegion: "Santa Cruz de Tenerife",
        addressCountry: "ES",
      },
      hasMap: r.maps,
      openingHoursSpecification: [
        {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
          opens,
          closes,
        },
      ],
      sameAs: r.tripadvisor ? [r.tripadvisor] : undefined,
      parentOrganization: { "@id": `${SITE}/#organization` },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: c.home, item: `${SITE}${href("home", locale)}` },
        { "@type": "ListItem", position: 2, name: c.restaurants, item: `${SITE}${href("restaurants", locale)}` },
        { "@type": "ListItem", position: 3, name: r.name },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faq.map(({ q, a }) => ({
        "@type": "Question",
        name: q,
        acceptedAnswer: { "@type": "Answer", text: a },
      })),
    },
  ];
}

export function RestaurantDetail({ restaurant: r, locale }: { restaurant: Doc; locale: Locale }) {
  const c = COPY[locale];
  const slug = r.slug.current as string;
  const hero = image(r.heroPhoto ?? r.photo);
  const { opens, closes } = (r.openingHours ?? { opens: "13:00", closes: "23:30" }) as { opens: string; closes: string };
  const hours = hoursText(r, locale);
  const actions = siteSettings().actionPhotos ?? {};
  const dish = featuredDish(locale);
  const offer = restaurantOffers(r)[0];
  const offerImg = offer ? image(offer.photo) : undefined;
  const menus = ((r.menus ?? []) as { _ref: string }[]).map((m) => deref(m)).filter(Boolean) as Doc[];
  const [mainMenu, ...otherMenus] = menus;
  const reviews = sortedReviews(r, locale);
  const phone = formatPhone(r.phone);
  const faq = ((page("restaurantes")?.faq ?? []) as Doc[]).map((f) => ({
    q: t(f.question, locale),
    a: t(f.answer, locale).replaceAll("{telefono}", phone),
  }));

  const actionCards = [
    { label: c.book, link: href("book", locale), photo: actions.book },
    { label: c.order, link: href("order", locale), photo: actions.order },
    { label: c.menus, link: href("menus", locale), photo: actions.menus },
  ];

  return (
    <>
      <PageRestaurant slug={slug} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd(r, locale, faq)) }} />

      {/* Hero */}
      <div className="relative h-[420px] md:h-[460px]">
        <div className={cn(IMAGE_BG, "absolute inset-0")}>
          {hero && <FillImage src={hero.src} alt={r.name} sizes="100vw" priority />}
        </div>
        <div className="absolute inset-0 scrim" />
        <div className="absolute inset-x-0 bottom-0 container-bb pb-10">
          <OpenStatus locale={locale} opens={opens} closes={closes} hoursText={hours} />
          <h1 className="text-2xl leading-[1.1] md:text-[56px] md:leading-[1.04]">{r.name}</h1>
        </div>
      </div>

      {/* Book / order / menus */}
      <div className="container-bb pt-8 pb-12">
        <div className="grid gap-5 md:grid-cols-3">
          {actionCards.map((a) => (
            <PhotoCard
              key={a.label}
              link={a.link}
              img={image(a.photo)?.src}
              imgAlt={a.label}
              sizes="(min-width: 768px) 50vw, 100vw"
              className="min-h-[220px] md:min-h-[300px]"
            >
              <p className="text-lg whitespace-nowrap text-arena-50">{a.label}</p>
            </PhotoCard>
          ))}
        </div>
      </div>

      {/* Intro */}
      <section className="py-6 md:py-28 pt-2 pb-0 md:pt-4">
        <div className="container-bb">
          <p className="text-base text-arena-500 md:text-lg">
            {c.intro(r.name, r.area, r.town, opens, closes)} {t(r.description, locale)}
          </p>
        </div>
      </section>

      {/* How to find us + map */}
      <section className={SECTION}>
        <div className="container-bb">
          <div className="grid gap-8 md:grid-cols-2">
            <div className="rounded-card border border-arena-800 bg-arena-900 p-7 transition-[transform,border-color,box-shadow] duration-300 md:p-8">
              <h2 className="mb-2 text-xl">{c.findUs}</h2>
              <InfoRow icon={<MapPinIcon />} label={c.address}>
                {r.maps ? (
                  <a href={r.maps} target="_blank" rel="noopener" className={LINK}>
                    {r.address}
                  </a>
                ) : (
                  r.address
                )}
              </InfoRow>
              {r.phone && (
                <InfoRow icon={<PhoneIcon />} label={c.phone}>
                  <a href={`tel:+34${phoneDigits(r.phone)}`} className={cn(LINK, "tabular-nums")}>
                    {phone}
                  </a>
                </InfoRow>
              )}
              <InfoRow icon={<ClockIcon />} label={c.hours}>
                {hours}
              </InfoRow>
              {r.mobile && (
                <InfoRow icon={<WhatsAppIcon />} label="WhatsApp">
                  <a
                    href={`https://wa.me/34${phoneDigits(r.mobile)}`}
                    target="_blank"
                    rel="noopener"
                    className={cn(LINK, "tabular-nums")}
                  >
                    {formatPhone(r.mobile)}
                  </a>
                </InfoRow>
              )}
            </div>
            <RestaurantMap locale={locale} name={r.name} lat={r.location?.lat ?? 0} lng={r.location?.lng ?? 0} />
          </div>
        </div>
      </section>

      {/* Featured dish + offer */}
      <section className={SECTION}>
        <div className="container-bb" data-reveal="">
          <div className={offer ? "grid gap-6 lg:grid-cols-2 lg:gap-8" : "grid gap-6"}>
            <PhotoCard
              link={dish.href}
              img={dish.image}
              imgAlt={dish.title}
              sizes="(min-width: 768px) 50vw, 100vw"
              className={offer ? "min-h-[280px] md:min-h-[560px]" : "min-h-[280px] md:min-h-[520px]"}
            >
              <p className="mb-1 text-2xs font-bold tracking-[.16em] text-accent-light uppercase">{c.featured}</p>
              <h3 className="text-xl text-arena-50 md:text-2xl">{dish.title}</h3>
            </PhotoCard>
            {offer && (
              <PhotoCard
                link={href("offers", locale, slug)}
                img={offerImg?.src}
                imgAlt={alt(offer.photo, locale, t(offer.title, locale))}
                sizes="(min-width: 768px) 50vw, 100vw"
                className="min-h-[280px] md:min-h-[560px]"
              >
                <p className="mb-1 text-2xs font-bold tracking-[.16em] text-ambar-500 uppercase">{c.offer}</p>
                <h3 className="text-xl text-arena-50 md:text-2xl">{t(offer.title, locale)}</h3>
              </PhotoCard>
            )}
          </div>
        </div>
      </section>

      {/* Menus */}
      {mainMenu && (
        <section className={SECTION}>
          <div className="container-bb">
            <p className="mb-3 text-[length:var(--text-xs)] font-bold tracking-[.16em] text-accent-light uppercase">{c.menus}</p>
            <h2 className="mb-6 text-2xl md:text-3xl">{c.whatToEat(r.area)}</h2>
            <SiteLink
              href={href("menu", locale, mainMenu.slug.current)}
              className={cn(CARD_LINK.replace("relative block", "block"), "mb-6")}
            >
              <div className="grid lg:grid-cols-2">
                <div className="relative max-lg:aspect-[16/9] lg:h-full lg:min-h-[320px]">
                  <div className={cn(IMAGE_BG, "absolute inset-0 transition-transform duration-500 group-hover:scale-[1.03]")}>
                    {image(mainMenu.card) && (
                      <FillImage
                        src={image(mainMenu.card)!.src}
                        alt={alt(mainMenu.card, locale)}
                        sizes="(min-width: 1024px) 50vw, 100vw"
                      />
                    )}
                  </div>
                  <span className="absolute top-5 left-5 rounded-pill bg-arena-950/80 px-3 py-1.5 text-2xs font-bold tracking-[.16em] text-ambar-500 uppercase backdrop-blur-sm">
                    {c.featuredMenu}
                  </span>
                </div>
                <div className="flex flex-col justify-center p-6 md:p-9">
                  <h2 className="mb-3 text-2xl md:text-3xl">{t(mainMenu.title, locale)}</h2>
                  <p className="max-w-[46ch] text-base text-arena-500">{t(mainMenu.text, locale)}</p>
                </div>
              </div>
            </SiteLink>
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" data-reveal-stagger="true" data-reveal="">
              {otherMenus.map((m) => {
                const img = image(m.card);
                return (
                  <li key={m._id}>
                    <SiteLink
                      href={href("menu", locale, m.slug.current)}
                      className={cn(CARD_LINK.replace("relative block", "block"), "h-full")}
                    >
                      <div className="relative aspect-[16/10]">
                        <div className={cn(IMAGE_BG, "absolute inset-0 transition-transform duration-500 group-hover:scale-[1.03]")}>
                          {img && (
                            <FillImage
                              src={img.src}
                              alt={alt(m.card, locale)}
                              sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                            />
                          )}
                        </div>
                        {m.badge === "novedad" && (
                          <span className="absolute top-4 left-4 inline-flex h-[20px] items-center rounded-[5px] bg-ambar-500 px-2 text-[10px] font-bold tracking-[.12em] text-arena-950 uppercase">
                            {c.novelty}
                          </span>
                        )}
                      </div>
                      <div className="p-5">
                        <h2 className="mb-1.5 text-lg md:text-xl">{t(m.title, locale)}</h2>
                        <p className="text-base text-arena-500">{t(m.text, locale)}</p>
                      </div>
                    </SiteLink>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      )}

      {/* Reviews */}
      {reviews.length > 0 && (
        <section className={SECTION}>
          <div className="container-bb" data-reveal="">
            <h2 className={H2}>{c.reviewsTitle(r.area)}</h2>
            <p className="max-w-[64ch] text-base text-arena-500 md:text-lg">{c.reviewsLead}</p>
            <ReviewsCarousel reviews={reviews} />
          </div>
        </section>
      )}

      {/* FAQ */}
      {faq.length > 0 && (
        <section className={SECTION}>
          <div className="container-bb" data-reveal="">
            <h2 className={H2}>{c.faq}</h2>
            <div className="mt-4">
              <div className="divide-y divide-arena-800/70 border-t border-arena-800/70">
                {faq.map((f) => (
                  <details key={f.q} className="group">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 font-semibold md:text-lg [&::-webkit-details-marker]:hidden">
                      {f.q}
                      <span
                        aria-hidden="true"
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-pill border border-arena-700 text-arena-500 transition-transform group-open:rotate-45 group-open:border-accent-light group-open:text-accent-light"
                      >
                        <PlusIcon />
                      </span>
                    </summary>
                    <p className="pb-5 text-base text-arena-500">{f.a}</p>
                  </details>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
