// Legal pages (aviso legal, términos, privacidad, cookies): CMS `page` docs whose
// `sections[].body` is Portable Text (paragraphs, bullet lists, strong, links,
// tables and the cookie-settings widget).
import { Fragment } from "react";
import { page, t, type Doc, type Locale } from "@/lib/cms";
import { alternate } from "@/lib/routes";
import { SiteLink } from "../ui";
import { CookieStatus } from "./cookie-status";

export type LegalSlug = "legal" | "terminos" | "privacidad" | "cookies";

const COPY = {
  es: { updated: "Última actualización: ", dateLocale: "es-ES" },
  en: { updated: "Last updated: ", dateLocale: "en-GB" },
} as const;

type Span = { _type: "span"; text: string; marks?: string[] };
type MarkDef = { _type: string; href?: string };
type Block =
  | { _type: "block"; children: Span[]; markDefs?: MarkDef[]; listItem?: string; style?: string }
  | { _type: "proseTable"; headerRow?: boolean; rows: { cells: string[] }[] }
  | { _type: "cookieButton" };

const DECORATORS = new Set(["strong", "em"]);
const SOURCE_ORIGIN = /^https?:\/\/(website-bombaybabu-nextjs\.vercel\.app|(www\.)?bombaybabu\.com)/;

/** Links that point at the source site become local routes in the page's language. */
function localHref(raw: string, locale: Locale): string {
  const stripped = raw.replace(SOURCE_ORIGIN, "") || "/";
  if (!stripped.startsWith("/")) return stripped; // mailto:, tel:, external sites
  const [path, rest = ""] = stripped.split(/(?=[?#])/);
  return alternate(path, locale) + rest;
}

function Link({ href, locale, children }: { href: string; locale: Locale; children: React.ReactNode }) {
  const to = localHref(href, locale);
  if (to.startsWith("/")) return <SiteLink href={to}>{children}</SiteLink>;
  const external = /^https?:/.test(to);
  return (
    <a href={to} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
      {children}
    </a>
  );
}

function Spans({ block, locale }: { block: Extract<Block, { _type: "block" }>; locale: Locale }) {
  // The snapshot dropped the markDefs' _key: annotation keys map to markDefs in order of appearance.
  const keys: string[] = [];
  for (const s of block.children) for (const m of s.marks ?? []) if (!DECORATORS.has(m) && !keys.includes(m)) keys.push(m);
  const defFor = (m: string) => block.markDefs?.[keys.indexOf(m)];

  return (
    <>
      {block.children.map((s, i) => {
        let node: React.ReactNode = s.text;
        for (const m of s.marks ?? []) {
          if (m === "strong") node = <strong>{node}</strong>;
          else if (m === "em") node = <em>{node}</em>;
          else {
            const def = defFor(m);
            if (def?._type === "link" && def.href) node = <Link href={def.href} locale={locale}>{node}</Link>;
          }
        }
        return <Fragment key={i}>{node}</Fragment>;
      })}
    </>
  );
}

function Body({ blocks, locale }: { blocks: Block[]; locale: Locale }) {
  const out: React.ReactNode[] = [];
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    if (b._type === "block" && b.listItem) {
      const items: Extract<Block, { _type: "block" }>[] = [];
      while (i < blocks.length) {
        const c = blocks[i];
        if (c._type !== "block" || !c.listItem) break;
        items.push(c);
        i++;
      }
      i--;
      out.push(
        <ul key={i} className="flex list-disc flex-col gap-1.5 pl-5">
          {items.map((it, j) => (
            <li key={j}>
              <Spans block={it} locale={locale} />
            </li>
          ))}
        </ul>,
      );
    } else if (b._type === "block") {
      out.push(
        <p key={i}>
          <Spans block={b} locale={locale} />
        </p>,
      );
    } else if (b._type === "proseTable") {
      const [head, ...rows] = b.headerRow ? b.rows : [undefined, ...b.rows];
      out.push(
        <div key={i} className="overflow-x-auto">
          <table className="w-full min-w-[560px] border-collapse text-base">
            {head && (
              <thead>
                <tr>
                  {head.cells.map((c, j) => (
                    <th key={j} className="border-b border-arena-700 py-2 pr-4 text-left font-semibold text-arena-100">
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
            )}
            <tbody>
              {rows.map((r, j) => (
                <tr key={j}>
                  {r!.cells.map((c, k) => (
                    <td key={k} className="border-b border-arena-800 py-2 pr-4 align-top">
                      {c}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      );
    } else if (b._type === "cookieButton") {
      out.push(
        <div key={i} className="mt-2">
          <CookieStatus locale={locale} />
        </div>,
      );
    }
  }
  return <>{out}</>;
}

function blocksFor(body: unknown, locale: Locale): Block[] {
  const list = (body ?? []) as { language: string; value: Block[] }[];
  return (list.find((v) => v.language === locale) ?? list.find((v) => v.language === "es"))?.value ?? [];
}

export function LegalPage({ slug, locale }: { slug: LegalSlug; locale: Locale }) {
  const doc = page(slug);
  if (!doc) return null;
  const c = COPY[locale];
  const updated = doc.updatedAt
    ? new Date(`${doc.updatedAt}T00:00:00Z`).toLocaleDateString(c.dateLocale, {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      })
    : "";

  return (
    <section className="py-14 md:py-20">
      <div className="container-bb">
        <h1 className="mb-4 text-2xl leading-[1.1] md:text-[46px] md:leading-[1.08]">{t(doc.title, locale)}</h1>
        {doc.intro && <p className="text-base text-arena-500 md:text-lg">{t(doc.intro, locale)}</p>}
        <div className="mt-10 flex flex-col gap-8">
          {(doc.sections ?? []).map((s: Doc, i: number) => (
            <section key={i}>
              <h2 className="mb-3 text-xl md:text-2xl">{t(s.title, locale)}</h2>
              <div className="flex flex-col gap-3 text-base text-arena-500 [&_a]:text-accent-light [&_a:hover]:text-ambar-500 [&_strong]:text-arena-100">
                <Body blocks={blocksFor(s.body, locale)} locale={locale} />
              </div>
            </section>
          ))}
        </div>
        {updated && (
          <p className="mt-12 text-sm text-arena-650">
            {c.updated}
            {updated}
          </p>
        )}
      </div>
    </section>
  );
}
