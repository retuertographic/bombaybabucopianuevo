import { cn } from "@/lib/utils";
import { CARTAS, FEATURED_DISH, HERO, PROMOS } from "./data";
import { RestaurantCarousel } from "./restaurant-carousel";
import { ReviewsCarousel } from "./reviews-carousel";
import { YourRestaurant } from "./your-restaurant";
import { FeaturedCard, FillImage, HoverArrow, IMAGE_BG, SiteLink, btn } from "./ui";

const SECTION = "py-6 md:py-28";
const H2 = "mb-4 text-2xl md:text-[46px] md:leading-[1.06]";
const LEAD = "text-base text-arena-500 md:text-lg";
const PROMO_CARD =
  "grid items-stretch gap-0 overflow-hidden rounded-card border border-arena-800 bg-arena-900 transition-[transform,border-color,box-shadow] duration-300 md:grid-cols-2";

export function Hero() {
  return (
    <div className="relative h-[100svh] min-h-[560px] overflow-hidden">
      <div className={cn(IMAGE_BG, "absolute inset-0 animate-kenburns")}>
        <FillImage src={HERO.src} alt={HERO.alt} sizes="100vw" priority />
      </div>
      <div className="absolute inset-0 scrim" />
      <div className="absolute inset-x-0 bottom-0 container-bb pb-[calc(12rem+var(--hero-extra))] text-center md:pb-[calc(5rem+var(--hero-extra))] md:text-left">
        <h1 className="mx-auto max-w-[18ch] animate-rise text-3xl leading-[1.06] text-arena-100 md:mx-0 md:mb-8 md:text-[72px] md:leading-[1.02]">
          {HERO.title}
        </h1>
        <div className="hidden animate-rise-late md:flex md:justify-start">
          <SiteLink href="/reservar" className={btn.primaryLg}>
            Reservar mesa
          </SiteLink>
        </div>
      </div>
    </div>
  );
}

export function Cartas() {
  return (
    <section className={SECTION}>
      <div className="container-bb" data-reveal="">
        <h2 className={H2}>Cartas y menús</h2>
        <p className={LEAD}>
          Cocina del norte de la India: especias, marinados y tandoori. La misma carta y los mismos precios en los ocho
          restaurantes.
        </p>
        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {CARTAS.map((c) => (
            <li key={c.href}>
              <SiteLink
                href={c.href}
                className="group relative block aspect-[16/10] overflow-hidden rounded-card border border-arena-800 transition-colors hover:border-accent-light/60 sm:aspect-[3/4]"
              >
                <div className={cn(IMAGE_BG, "absolute inset-0 transition-transform duration-500 group-hover:scale-[1.03]")}>
                  <FillImage src={c.image} alt={c.alt} sizes="(min-width: 1024px) 275px, (min-width: 640px) 50vw, 100vw" />
                </div>
                <div className="absolute inset-x-0 bottom-0 h-3/5 scrim-card" />
                {c.badge && (
                  <span className="absolute top-4 left-4 inline-flex h-[20px] items-center rounded-[5px] bg-ambar-500 px-2 text-[10px] font-bold tracking-[.12em] text-arena-950 uppercase">
                    {c.badge}
                  </span>
                )}
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 md:p-6">
                  <h3 className="text-xl text-arena-50 md:text-2xl">{c.label}</h3>
                  <HoverArrow />
                </div>
              </SiteLink>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Restaurantes() {
  return (
    <section id="restaurantes" className={SECTION}>
      <div className="container-bb" data-reveal="">
        <div className="grid gap-6 lg:grid-cols-2 lg:gap-8">
          <div className="order-2 flex flex-col justify-end rounded-card border border-arena-800 bg-arena-900 p-7 md:p-10 lg:order-1">
            <h2 className={H2}>Ocho restaurantes en Tenerife</h2>
            <p className="mb-8 max-w-[52ch] text-base text-arena-500 md:text-lg">
              Misma carta, mismos precios y mismo horario en todos. Del sur al norte de la isla, siempre hay uno cerca.
            </p>
            <div>
              <SiteLink href="/restaurantes" className={btn.primaryLg}>
                Ver todos los restaurantes
              </SiteLink>
            </div>
          </div>
          <RestaurantCarousel />
        </div>
      </div>
    </section>
  );
}

export function PlatoDestacado() {
  return (
    <section className={cn(SECTION, "pt-0")}>
      <div className="container-bb" data-reveal="">
        <div className="grid gap-6">
          <FeaturedCard
            href={FEATURED_DISH.href}
            image={FEATURED_DISH.image}
            title={FEATURED_DISH.name}
            eyebrow="Plato destacado"
            sizes="(min-width: 1180px) 1140px, 100vw"
            className="min-h-[280px] md:min-h-[520px]"
          />
        </div>
      </div>
    </section>
  );
}

export function Resenas() {
  return (
    <section className={cn(SECTION, "pt-0")}>
      <div className="container-bb" data-reveal="">
        <h2 className={H2}>Lo que cuentan quienes ya han venido</h2>
        <p className="max-w-[64ch] text-base text-arena-500 md:text-lg">
          Reseñas reales de nuestras fichas de Google, restaurante por restaurante.
        </p>
        <ReviewsCarousel />
      </div>
    </section>
  );
}

function PromoText({ title, text, cta, href }: { title: string; text: string; cta: string; href: string }) {
  return (
    <>
      <h2 className="mb-4 text-2xl md:text-[38px] md:leading-[1.08]">{title}</h2>
      <p className="mb-7 max-w-[46ch] text-base text-arena-500 md:text-lg">{text}</p>
      <div>
        <SiteLink href={href} className={btn.primaryLg}>
          {cta}
        </SiteLink>
      </div>
    </>
  );
}

export function Cupon() {
  return (
    <section className={cn(SECTION, "pt-0")}>
      <div className="container-bb" data-reveal="">
        <div className={PROMO_CARD}>
          <div className="flex flex-col justify-center p-7 md:p-12">
            <PromoText
              title="Regala una cena en Bombay Babu"
              text="El regalo fácil para quien disfruta comiendo. Elige el importe, escribe tu mensaje y llega por email. Válido seis meses en los ocho restaurantes."
              cta="Elegir cupón"
              href="/cupon"
            />
          </div>
          <div className={cn(IMAGE_BG, "relative min-h-[240px] md:min-h-[400px]")}>
            <FillImage src={PROMOS.cupon.image} alt={PROMOS.cupon.alt} sizes="(min-width: 768px) 570px, 100vw" />
          </div>
        </div>
      </div>
    </section>
  );
}

export function Pedir() {
  return (
    <section className={cn(SECTION, "pt-0")}>
      <div className="container-bb" data-reveal="">
        <div className={PROMO_CARD}>
          <div className={cn(IMAGE_BG, "relative order-2 min-h-[240px] md:order-1 md:min-h-[400px]")}>
            <FillImage src={PROMOS.pedir.image} alt={PROMOS.pedir.alt} sizes="(min-width: 768px) 570px, 100vw" />
          </div>
          <div className="order-1 flex flex-col justify-center p-7 md:order-2 md:p-12">
            <PromoText
              title="Pedido a domicilio"
              text="La misma carta, en tu mesa. Pide por nuestra plataforma, por Glovo o Uber Eats, o llama al restaurante y pasa a recogerlo."
              cta="Pedir ahora"
              href="/pedir"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

export function Reservar() {
  return (
    <section className={cn(SECTION, "pt-0")}>
      <div className="container-bb" data-reveal="">
        <div className={PROMO_CARD}>
          <div className="flex flex-col justify-center p-7 md:p-12">
            <PromoText
              title="Reserva tu mesa"
              text="Elige restaurante, día y hora. Confirmación inmediata, sin tener que llamar. Abrimos todos los días, festivos incluidos."
              cta="Reservar ahora"
              href="/reservar"
            />
          </div>
          <YourRestaurant />
        </div>
      </div>
    </section>
  );
}
