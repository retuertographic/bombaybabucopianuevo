// Menu detail page (/carta/[slug], /en/menu/[slug]): à-la-carte menus and set menus.
import { image, t, type Doc, type Locale } from "@/lib/cms";
import { href } from "@/lib/routes";
import { FillImage, IMAGE_BG } from "../ui";
import { MenuNav, MenuSections, PriceCard } from "./menu-client";
import { ALLERGEN_ORDER, COPY, SPICE_NAMES, allergenLabel, spiceScaleText } from "./menu-copy";
import { faqItems, isSetMenu, menuJsonLd, menuPills, menuSections, priceRows, priceText } from "./menu-data";
import { AllergenIcon, ChilliScale, FlameSprite, PlusIcon } from "./menu-icons";

const EYEBROW = "text-[length:var(--text-xs)] font-bold tracking-[.16em] text-accent-light uppercase";
const SCROLL_UNDER_NAV = "scroll-mt-[calc(var(--header-h,76px)+var(--nav-carta-h,128px)-var(--scroll-pad,96px))]";

function SpiceScaleBlock({ locale }: { locale: Locale }) {
  const c = COPY[locale];
  return (
    <section id="picante" className={`py-6 md:py-28 ${SCROLL_UNDER_NAV} pb-0`}>
      <div className="container-bb">
        <p className={`mb-3 ${EYEBROW}`}>{c.spiceTitle}</p>
        <p className="mb-5 text-base text-arena-500">{c.spiceIntro}</p>
        <ol className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5" aria-label={c.spiceTitle}>
          {SPICE_NAMES.map((name, level) => (
            <li
              key={name}
              className={`flex flex-col items-center gap-3 rounded-card border border-arena-800 bg-arena-900 px-4 py-5 text-center ${
                level > 0 ? "hover:border-accent-light/60" : ""
              }`}
            >
              <span className="font-display text-xl">{name}</span>
              <ChilliScale level={level} size={18} />
              <span className="text-sm text-arena-500">{spiceScaleText(level, locale)}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function AllergenBlock({ locale, warning }: { locale: Locale; warning: string }) {
  const c = COPY[locale];
  return (
    <section className="py-6 md:py-28 pb-0">
      <div className="container-bb">
        <div id="alergenos" className="scroll-mt-32">
          <p className={`mb-3 ${EYEBROW}`}>{c.allergensTitle}</p>
          {warning && (
            <p
              role="note"
              className="mb-4 rounded-card border border-ambar-700/50 bg-ambar-500/10 px-4 py-3 text-base text-arena-100"
            >
              {warning}
            </p>
          )}
          <p className="mb-5 text-base text-arena-500">{c.allergensIntro}</p>
          <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-7">
            {ALLERGEN_ORDER.map((a) => (
              <li
                key={a}
                className="flex flex-col items-center gap-2.5 rounded-card border border-arena-800 bg-arena-950/40 px-2 py-4 text-center text-sm text-arena-500"
              >
                <AllergenIcon id={a} size={26} />
                <span className="leading-tight">{allergenLabel(a, locale)}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function FaqBlock({ locale, items }: { locale: Locale; items: { q: string; a: string }[] }) {
  if (!items.length) return null;
  return (
    <section id="faq" className={`py-6 md:py-28 ${SCROLL_UNDER_NAV}`}>
      <div className="container-bb">
        <p className={`mb-3 ${EYEBROW}`}>{COPY[locale].faqTitle}</p>
        <div className="mt-4">
          <div className="divide-y divide-arena-800/70 border-t border-arena-800/70">
            {items.map((f) => (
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
  );
}

export function MenuDetail({ menu, locale }: { menu: Doc; locale: Locale }) {
  const set = isSetMenu(menu);
  const sections = menuSections(menu, locale);
  const hero = image(menu.hero) ?? image(menu.card);
  const showSpice = !menu.hideSpiceAndAllergens;
  const jsonLd = menuJsonLd(menu, locale, sections);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <FlameSprite />

      <div className="relative min-h-85 md:min-h-105">
        <div className={`${IMAGE_BG} absolute inset-0`}>
          {hero && <FillImage src={hero.src} alt={t(menu.card?.alt, locale)} sizes="100vw" priority />}
        </div>
        <div className="absolute inset-0 scrim" />
        <div className="absolute inset-x-0 bottom-0 container-bb pb-10">
          <h1 className="mb-3 text-2xl leading-[1.1] md:mb-4 md:text-[52px] md:leading-[1.06]">
            {t(menu.title, locale)}
          </h1>
          <p className="text-base text-arena-300 md:text-lg">{t(menu.text, locale)}</p>
        </div>
      </div>

      <MenuNav
        locale={locale}
        pills={menuPills(menu, locale)}
        sections={sections.map((s) => ({ id: s.id, title: s.title }))}
      />

      <MenuSections locale={locale} sections={sections} />

      {set && (
        <section id="pedir" className={`py-6 md:py-28 ${SCROLL_UNDER_NAV} pb-0`}>
          <div className="container-bb">
            <PriceCard
              locale={locale}
              text={priceText(menu, locale)}
              rows={priceRows(menu, locale)}
              bookHref={href("book", locale)}
            />
          </div>
        </section>
      )}
      {showSpice && <SpiceScaleBlock locale={locale} />}
      {showSpice && <AllergenBlock locale={locale} warning={t(menu.allergenWarning, locale)} />}
      <FaqBlock locale={locale} items={faqItems(menu, locale)} />
    </>
  );
}
