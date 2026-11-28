// "Sobre nosotros" / "About us" (CMS page `nosotros`).
import { alt, image, page, t, type Doc, type Locale } from "@/lib/cms";
import { href } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { btn, FillImage, IMAGE_BG, SiteLink } from "../ui";

const CARD = "rounded-card border border-arena-800 bg-arena-900 transition-[transform,border-color,box-shadow] duration-300";

function Story({
  block,
  locale,
  photoFirst,
  cta,
}: {
  block: Doc;
  locale: Locale;
  photoFirst?: boolean;
  cta?: { label: string; href: string };
}) {
  const img = image(block.photo);
  const paragraphs = t(block.text, locale)
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  const photo = (
    <div className="relative max-lg:aspect-[16/10] lg:h-full lg:min-h-[320px]">
      <div className={cn(IMAGE_BG, "absolute inset-0")}>
        {img && <FillImage src={img.src} alt={alt(block.photo, locale)} sizes="(min-width: 1024px) 40vw, 100vw" />}
      </div>
    </div>
  );
  return (
    <div className={cn(CARD, "grid overflow-hidden", photoFirst ? "lg:grid-cols-[1fr_1.25fr]" : "lg:grid-cols-[1.25fr_1fr]")}>
      {photoFirst && photo}
      <div className="flex flex-col justify-center p-7 md:p-9">
        <h2 className="mb-4 max-w-[24ch] text-2xl md:text-[34px] md:leading-[1.1]">{t(block.title, locale)}</h2>
        <div className="max-w-[62ch] space-y-4 text-base text-arena-500 md:text-lg">
          {paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
        {cta && (
          <div className="mt-5 flex">
            <SiteLink href={cta.href} className={`${btn.outline} h-10 px-4 text-base w-full md:w-auto`}>
              {cta.label}
            </SiteLink>
          </div>
        )}
      </div>
      {!photoFirst && photo}
    </div>
  );
}

export function AboutPage({ locale }: { locale: Locale }) {
  const doc = page("nosotros");
  if (!doc) return null;
  const hero = image(doc.hero);
  const columns = [doc.aboutColumns?.column1, doc.aboutColumns?.column2, doc.aboutColumns?.column3].filter(Boolean) as Doc[];

  return (
    <>
      <section className="py-6 md:py-28 pb-0">
        <div className="container-bb">
          <h1 className="mb-5 max-w-[20ch] text-2xl leading-[1.1] md:text-[52px] md:leading-[1.06]">{t(doc.title, locale)}</h1>
          <p className="text-base text-arena-500 md:text-lg">{t(doc.intro, locale)}</p>
          <div className={cn("relative", IMAGE_BG, "mt-10 h-[300px] rounded-card md:h-[440px]")}>
            {hero && (
              <FillImage src={hero.src} alt={alt(doc.hero, locale)} sizes="(min-width: 1180px) 1100px, 100vw" priority />
            )}
          </div>
          <div className="mt-12 grid gap-10 md:grid-cols-3">
            {columns.map((c, i) => (
              <div key={i}>
                <h2 className="mb-2 text-lg">{t(c.title, locale)}</h2>
                <p className="text-base text-arena-500">{t(c.text, locale)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      {doc.aboutPhilosophy && (
        <section className="py-6 md:py-28 pb-0">
          <div className="container-bb">
            <Story block={doc.aboutPhilosophy} locale={locale} />
          </div>
        </section>
      )}
      {doc.aboutLamb && (
        <section className="py-6 md:py-28">
          <div className="container-bb">
            <Story
              block={doc.aboutLamb}
              locale={locale}
              photoFirst
              cta={{ label: t(doc.aboutLamb.ctaLabel, locale), href: href("halal", locale) }}
            />
          </div>
        </section>
      )}
    </>
  );
}
