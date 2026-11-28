import { cn } from "@/lib/utils";
import { alt, deref, homePage, image, t, type Locale } from "@/lib/cms";
import { href } from "@/lib/routes";
import { featuredDish } from "./site-shell";
import { RestaurantCarousel } from "./restaurant-carousel";
import { ReviewsCarousel, type ReviewItem } from "./reviews-carousel";
import { YourRestaurant } from "./your-restaurant";
import { FeaturedCard, FillImage, HoverArrow, IMAGE_BG, SiteLink, btn } from "./ui";
import homeReviews from "@/content/home-reviews.json";

const SECTION = "py-6 md:py-28";
const H2 = "mb-4 text-2xl md:text-[46px] md:leading-[1.06]";
const LEAD = "text-base text-arena-500 md:text-lg";
const PROMO_CARD =
  "grid items-stretch gap-0 overflow-hidden rounded-card border border-arena-800 bg-arena-900 transition-[transform,border-color,box-shadow] duration-300 md:grid-cols-2";

const COPY = {
  es: {
    heroAlt: "Cazuela de pollo tikka masala, parrilla de tandoori y naan recién hecho",
    bookTable: "Reservar mesa",
    menusTitle: "Cartas y menús",
    menusLead:
      "Cocina del norte de la India: especias, marinados y tandoori. La misma carta y los mismos precios en los ocho restaurantes.",
    novelty: "Novedad",
    restaurantsTitle: "Ocho restaurantes en Tenerife",
    restaurantsLead:
      "Misma carta, mismos precios y mismo horario en todos. Del sur al norte de la isla, siempre hay uno cerca.",
    restaurantsCta: "Ver todos los restaurantes",
    featured: "Plato destacado",
    reviewsTitle: "Lo que cuentan quienes ya han venido",
    reviewsLead: "Reseñas reales de nuestras fichas de Google, restaurante por restaurante.",
    giftTitle: "Regala una cena en Bombay Babu",
    giftText:
      "El regalo fácil para quien disfruta comiendo. Elige el importe, escribe tu mensaje y llega por email. Válido seis meses en los ocho restaurantes.",
    giftCta: "Elegir cupón",
    orderTitle: "Pedido a domicilio",
    orderText:
      "La misma carta, en tu mesa. Pide por nuestra plataforma, por Glovo o Uber Eats, o llama al restaurante y pasa a recogerlo.",
    orderCta: "Pedir ahora",
    bookTitle: "Reserva tu mesa",
    bookText:
      "Elige restaurante, día y hora. Confirmación inmediata, sin tener que llamar. Abrimos todos los días, festivos incluidos.",
    bookCta: "Reservar ahora",
    yourRestaurant: "Tu restaurante",
  },
  en: {
    heroAlt: "Cazuela de pollo tikka masala, parrilla de tandoori y naan recién hecho",
    bookTable: "Book a table",
    menusTitle: "Our menus",
    menusLead:
      "North Indian cooking: spices, marinades and tandoori. The same menu and the same prices in all eight restaurants.",
    novelty: "New",
    restaurantsTitle: "Eight restaurants in Tenerife",
    restaurantsLead:
      "Same menu, same prices and same hours in all of them. From the south to the north of the island, there is always one nearby.",
    restaurantsCta: "See all restaurants",
    featured: "Featured dish",
    reviewsTitle: "What people who have been here say",
    reviewsLead: "Real reviews from our Google listings, restaurant by restaurant.",
    giftTitle: "Give a dinner at Bombay Babu",
    giftText:
      "The easy gift for someone who loves eating. Pick the amount, write your message, and it arrives by email. Valid for six months at all eight restaurants.",
    giftCta: "Choose a gift card",
    orderTitle: "Home delivery",
    orderText:
      "The same menu, at your table. Order through our platform, Glovo or Uber Eats, or call the restaurant and collect.",
    orderCta: "Order now",
    bookTitle: "Book your table",
    bookText:
      "Pick a restaurant, a day and a time. Confirmed on the spot, no need to call. Open every day, holidays included.",
    bookCta: "Book now",
    yourRestaurant: "Your restaurant",
  },
};

function PromoText({ title, text, cta, link }: { title: string; text: string; cta: string; link: string }) {
  return (
    <>
      <h2 className="mb-4 text-2xl md:text-[38px] md:leading-[1.08]">{title}</h2>
      <p className="mb-7 max-w-[46ch] text-base text-arena-500 md:text-lg">{text}</p>
      <div>
        <SiteLink href={link} className={btn.primaryLg}>
          {cta}
        </SiteLink>
      </div>
    </>
  );
}

export function HomePage({ locale }: { locale: Locale }) {
  const c = COPY[locale];
  const home = homePage();
  const hero = image(home.hero);
  const dish = featuredDish(locale);
  const menus = (home.homeMenus ?? []).map(deref).filter(Boolean) as NonNullable<ReturnType<typeof deref>>[];
  const reviews: ReviewItem[] = (homeReviews[locale] as string[])
    .map((id) => deref({ _ref: id }))
    .filter(Boolean)
    .map((r) => ({
      name: r!.author,
      place: deref(r!.restaurant)?.area ?? "",
      text: r!.text,
      rating: r!.rating ?? 5,
    }));

  return (
    <>
      {/* Hero */}
      <div className="relative h-[100svh] min-h-[560px] overflow-hidden">
        <div className={cn(IMAGE_BG, "absolute inset-0 animate-kenburns")}>
          {hero && <FillImage src={hero.src} alt={c.heroAlt} sizes="100vw" priority />}
        </div>
        <div className="absolute inset-0 scrim" />
        <div className="absolute inset-x-0 bottom-0 container-bb pb-[calc(12rem+var(--hero-extra))] text-center md:pb-[calc(5rem+var(--hero-extra))] md:text-left">
          <h1 className="mx-auto max-w-[18ch] animate-rise text-3xl leading-[1.06] text-arena-100 md:mx-0 md:mb-8 md:text-[72px] md:leading-[1.02]">
            {t(home.title, locale)}
          </h1>
          <div className="hidden animate-rise-late md:flex md:justify-start">
            <SiteLink href={href("book", locale)} className={btn.primaryLg}>
              {c.bookTable}
            </SiteLink>
          </div>
        </div>
      </div>

      {/* Cartas y menús */}
      <section className={SECTION}>
        <div className="container-bb" data-reveal="">
          <h2 className={H2}>{c.menusTitle}</h2>
          <p className={LEAD}>{c.menusLead}</p>
          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
            {menus.map((m) => {
              const img = image(m.card);
              return (
                <li key={m._id}>
                  <SiteLink
                    href={href("menu", locale, m.slug.current)}
                    className="group relative block aspect-[16/10] overflow-hidden rounded-card border border-arena-800 transition-colors hover:border-accent-light/60 sm:aspect-[3/4]"
                  >
                    <div className={cn(IMAGE_BG, "absolute inset-0 transition-transform duration-500 group-hover:scale-[1.03]")}>
                      {img && (
                        <FillImage
                          src={img.src}
                          alt={alt(m.card, locale)}
                          sizes="(min-width: 1024px) 275px, (min-width: 640px) 50vw, 100vw"
                        />
                      )}
                    </div>
                    <div className="absolute inset-x-0 bottom-0 h-3/5 scrim-card" />
                    {m.badge === "novedad" && (
                      <span className="absolute top-4 left-4 inline-flex h-[20px] items-center rounded-[5px] bg-ambar-500 px-2 text-[10px] font-bold tracking-[.12em] text-arena-950 uppercase">
                        {c.novelty}
                      </span>
                    )}
                    <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 md:p-6">
                      <h3 className="text-xl text-arena-50 md:text-2xl">{t(m.name, locale)}</h3>
                      <HoverArrow />
                    </div>
                  </SiteLink>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Restaurantes */}
      <section id="restaurantes" className={SECTION}>
        <div className="container-bb" data-reveal="">
          <div className="grid gap-6 lg:grid-cols-2 lg:gap-8">
            <div className="order-2 flex flex-col justify-end rounded-card border border-arena-800 bg-arena-900 p-7 md:p-10 lg:order-1">
              <h2 className={H2}>{c.restaurantsTitle}</h2>
              <p className="mb-8 max-w-[52ch] text-base text-arena-500 md:text-lg">{c.restaurantsLead}</p>
              <div>
                <SiteLink href={href("restaurants", locale)} className={btn.primaryLg}>
                  {c.restaurantsCta}
                </SiteLink>
              </div>
            </div>
            <RestaurantCarousel />
          </div>
        </div>
      </section>

      {/* Plato destacado */}
      <section className={cn(SECTION, "pt-0")}>
        <div className="container-bb" data-reveal="">
          <div className="grid gap-6">
            <FeaturedCard
              href={dish.href}
              image={dish.image}
              title={dish.title}
              eyebrow={c.featured}
              sizes="(min-width: 1180px) 1140px, 100vw"
              className="min-h-[280px] md:min-h-[520px]"
            />
          </div>
        </div>
      </section>

      {/* Reseñas */}
      <section className={cn(SECTION, "pt-0")}>
        <div className="container-bb" data-reveal="">
          <h2 className={H2}>{c.reviewsTitle}</h2>
          <p className="max-w-[64ch] text-base text-arena-500 md:text-lg">{c.reviewsLead}</p>
          <ReviewsCarousel reviews={reviews} />
        </div>
      </section>

      {/* Cupón */}
      <section className={cn(SECTION, "pt-0")}>
        <div className="container-bb" data-reveal="">
          <div className={PROMO_CARD}>
            <div className="flex flex-col justify-center p-7 md:p-12">
              <PromoText title={c.giftTitle} text={c.giftText} cta={c.giftCta} link={href("giftCard", locale)} />
            </div>
            <div className={cn(IMAGE_BG, "relative min-h-[240px] md:min-h-[400px]")}>
              <FillImage
                src={image(home.giftCardPhoto)?.src ?? ""}
                alt={alt(home.giftCardPhoto, locale)}
                sizes="(min-width: 768px) 570px, 100vw"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Pedido a domicilio */}
      <section className={cn(SECTION, "pt-0")}>
        <div className="container-bb" data-reveal="">
          <div className={PROMO_CARD}>
            <div className={cn(IMAGE_BG, "relative order-2 min-h-[240px] md:order-1 md:min-h-[400px]")}>
              <FillImage
                src={image(home.deliveryPhoto)?.src ?? ""}
                alt={alt(home.deliveryPhoto, locale)}
                sizes="(min-width: 768px) 570px, 100vw"
              />
            </div>
            <div className="order-1 flex flex-col justify-center p-7 md:order-2 md:p-12">
              <PromoText title={c.orderTitle} text={c.orderText} cta={c.orderCta} link={href("order", locale)} />
            </div>
          </div>
        </div>
      </section>

      {/* Reserva */}
      <section className={cn(SECTION, "pt-0")}>
        <div className="container-bb" data-reveal="">
          <div className={PROMO_CARD}>
            <div className="flex flex-col justify-center p-7 md:p-12">
              <PromoText title={c.bookTitle} text={c.bookText} cta={c.bookCta} link={href("book", locale)} />
            </div>
            <YourRestaurant label={c.yourRestaurant} />
          </div>
        </div>
      </section>
    </>
  );
}
