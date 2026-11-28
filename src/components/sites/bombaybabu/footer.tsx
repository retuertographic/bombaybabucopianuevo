import type { Locale } from "@/lib/cms";
import { href, type RouteKey } from "@/lib/routes";
import { footerMenus, RESTAURANTS, SOCIAL } from "./data";
import { DICT } from "./dict";
import { SOCIAL_ICONS } from "./icons";
import { LanguageSelect } from "./language-select";
import { ManageCookiesButton } from "./manage-cookies";
import { ActiveLink } from "./active-link";

const EYEBROW = "mb-4 text-2xs font-bold tracking-[.16em] text-arena-650 uppercase";
const LINK = "inline-flex min-h-11 items-center text-arena-500 hover:text-accent-light";

function LinkColumn({ title, links }: { title: string; links: { label: string; href: string }[] }) {
  return (
    <div>
      <p className={EYEBROW}>{title}</p>
      <ul className="flex flex-col gap-1.5 text-base">
        {links.map((l) => (
          <li key={l.href}>
            <ActiveLink className={LINK} activeClassName="text-accent-light!" href={l.href}>
              {l.label}
            </ActiveLink>
          </li>
        ))}
      </ul>
    </div>
  );
}

const ACTION_KEYS: (keyof (typeof DICT)["es"]["footer"]["actionsList"] & RouteKey)[] = [
  "book",
  "order",
  "giftCard",
  "restaurants",
  "halal",
  "about",
  "contact",
];
const LEGAL_KEYS = ["legal", "terms", "privacy", "cookies"] as const;

export function Footer({ locale }: { locale: Locale }) {
  const d = DICT[locale].footer;
  return (
    <footer className="border-t border-arena-800 pt-16 pb-28 md:pt-20 md:pb-0">
      <div className="container-bb">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-4 lg:gap-10">
          <div>
            <p className={EYEBROW}>{d.follow}</p>
            <ul className="flex gap-3">
              {SOCIAL.map((s) => {
                const Icon = SOCIAL_ICONS[s.name];
                return (
                  <li key={s.name}>
                    <a
                      href={s.href}
                      target="_blank"
                      rel="noopener"
                      aria-label={`${s.name} · Bombay Babu`}
                      className="flex h-11 w-11 items-center justify-center rounded-pill border-[1.5px] border-arena-600 text-arena-500 transition-colors hover:border-accent-light hover:text-accent-light"
                    >
                      <Icon />
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
          <LinkColumn
            title={d.restaurants}
            links={RESTAURANTS.map((r) => ({ label: r.short, href: href("restaurant", locale, r.slug) }))}
          />
          <LinkColumn
            title={d.menus}
            links={footerMenus(locale).map((m) => ({ label: m.label, href: href("menu", locale, m.id) }))}
          />
          <LinkColumn
            title={d.actions}
            links={ACTION_KEYS.map((k) => ({ label: d.actionsList[k], href: href(k, locale) }))}
          />
        </div>
      </div>
      <div className="mt-14 border-t border-arena-800">
        <div className="container-bb flex flex-col gap-5 py-8 text-sm text-arena-650 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
          <LanguageSelect variant="footer" />
          <ul className="flex flex-wrap items-center gap-x-5 gap-y-1">
            {LEGAL_KEYS.map((k) => (
              <li key={k}>
                <ActiveLink
                  className="inline-flex min-h-11 items-center hover:text-accent-light"
                  activeClassName="text-accent-light"
                  href={href(k, locale)}
                >
                  {d[k]}
                </ActiveLink>
              </li>
            ))}
            <li>
              <ManageCookiesButton label={d.manageCookies} />
            </li>
          </ul>
          <p className="lg:text-right">© {new Date().getFullYear()} Bombay Babu</p>
        </div>
      </div>
    </footer>
  );
}
