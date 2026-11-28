// Menus index (/cartas, /en/menus): featured menu card + grid of the listed à-la-carte menus.
import { alt, image, page, t, type Doc, type Locale } from "@/lib/cms";
import { href } from "@/lib/routes";
import { FillImage, IMAGE_BG, SiteLink } from "../ui";
import { COPY } from "./menu-copy";
import { listedCartas } from "./menu-data";

const CARD =
  "group block overflow-hidden rounded-card border border-arena-800 transition-[border-color,transform,box-shadow] duration-300 hover:-translate-y-1 hover:border-accent-light/60 hover:shadow-[0_18px_40px_-20px_rgba(0,0,0,.7)]";
const CARD_IMG = `${IMAGE_BG} absolute inset-0 transition-transform duration-500 group-hover:scale-[1.03]`;

function CardImage({ menu, locale, sizes }: { menu: Doc; locale: Locale; sizes: string }) {
  const img = image(menu.card);
  return (
    <div className={CARD_IMG}>{img && <FillImage src={img.src} alt={alt(menu.card, locale)} sizes={sizes} />}</div>
  );
}

export function MenusIndex({ locale }: { locale: Locale }) {
  const doc = page("cartas");
  const c = COPY[locale];
  const cartas = listedCartas();
  const featured = cartas.find((m) => m.badge);
  const rest = cartas.filter((m) => m !== featured);

  return (
    <section className="py-6 md:py-28">
      <div className="container-bb">
        <h1 className="mb-3 text-2xl leading-[1.1] md:mb-4 md:text-[52px] md:leading-[1.06]">
          {t(doc?.title, locale)}
        </h1>
        <p className="text-base text-arena-500 md:text-lg">{t(doc?.intro, locale)}</p>

        {featured && (
          <SiteLink href={href("menu", locale, featured.slug.current)} className={`${CARD} mt-10`}>
            <div className="grid lg:grid-cols-2">
              <div className="relative max-lg:aspect-[16/9] lg:h-full lg:min-h-[320px]">
                <CardImage menu={featured} locale={locale} sizes="(min-width: 1024px) 50vw, 100vw" />
                <span className="absolute top-5 left-5 rounded-pill bg-arena-950/80 px-3 py-1.5 text-2xs font-bold tracking-[.16em] text-ambar-500 uppercase backdrop-blur-sm">
                  {c.featuredMenu}
                </span>
              </div>
              <div className="flex flex-col justify-center p-6 md:p-9">
                <h2 className="mb-3 text-2xl md:text-3xl">{t(featured.title, locale)}</h2>
                <p className="max-w-[46ch] text-base text-arena-500">{t(featured.text, locale)}</p>
              </div>
            </div>
          </SiteLink>
        )}

        <div className="mt-6">
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" data-reveal-stagger="true" data-reveal="">
            {rest.map((m) => (
              <li key={m._id}>
                <SiteLink href={href("menu", locale, m.slug.current)} className={`${CARD} h-full`}>
                  <div className="relative aspect-[16/10]">
                    <CardImage
                      menu={m}
                      locale={locale}
                      sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    />
                  </div>
                  <div className="p-5">
                    <h2 className="mb-1.5 text-lg md:text-xl">{t(m.title, locale)}</h2>
                    <p className="text-base text-arena-500">{t(m.text, locale)}</p>
                  </div>
                </SiteLink>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
