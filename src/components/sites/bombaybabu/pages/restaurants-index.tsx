import { cn } from "@/lib/utils";
import { image, page, restaurants, t, type Locale } from "@/lib/cms";
import { href } from "@/lib/routes";
import { FillImage, IMAGE_BG, SiteLink, btn } from "../ui";

const COPY = {
  es: { book: "Reservar mesa", order: "Pedir a domicilio" },
  en: { book: "Book a table", order: "Order delivery" },
};

const CARD =
  "group/card grid overflow-hidden rounded-card border border-arena-800 bg-arena-900 transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-1 hover:border-arena-700 hover:shadow-[0_18px_40px_-20px_rgba(0,0,0,.7)] sm:min-h-80 sm:grid-cols-2";
// Same class order as the source (its stylesheet order decides which size wins).
const SMALL = "h-10 px-4 text-base w-full sm:w-auto";

export function RestaurantsIndex({ locale }: { locale: Locale }) {
  const c = COPY[locale];
  const doc = page("restaurantes");

  return (
    <section className="py-6 md:py-28">
      <div className="container-bb">
        <h1 className="mb-4 text-2xl leading-[1.1] md:text-[52px] md:leading-[1.06]">{t(doc?.title, locale)}</h1>
        <p className="text-base text-arena-500 md:text-lg">{t(doc?.intro, locale)}</p>
        <ul className="mt-10 flex flex-col gap-5">
          {restaurants().map((r) => {
            const slug = r.slug.current as string;
            const link = href("restaurant", locale, slug);
            const img = image(r.photo ?? r.heroPhoto);
            return (
              <li key={r._id}>
                <div className={CARD}>
                  <SiteLink
                    href={link}
                    aria-hidden="true"
                    tabIndex={-1}
                    className="group relative block max-sm:aspect-video sm:h-full"
                  >
                    <div className={cn(IMAGE_BG, "absolute inset-0 transition-transform duration-500 group-hover:scale-[1.03]")}>
                      {img && <FillImage src={img.src} alt={r.name} sizes="(min-width: 640px) 50vw, 100vw" />}
                    </div>
                  </SiteLink>
                  <div className="flex flex-col justify-center p-6 md:p-8">
                    <h2 className="mb-2 text-lg md:text-xl">
                      <SiteLink href={link} className="transition-colors group-hover/card:text-accent-light">
                        {r.name}
                      </SiteLink>
                    </h2>
                    <p className="mb-6 text-base text-arena-500">{t(r.description, locale)}</p>
                    <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
                      <SiteLink href={href("book", locale)} className={`${btn.primary} ${SMALL}`}>
                        {c.book}
                      </SiteLink>
                      <SiteLink href={href("order", locale)} className={`${btn.outline} ${SMALL}`}>
                        {c.order}
                      </SiteLink>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
