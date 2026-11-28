// Halal certificates of our meat suppliers (CMS page `halal`).
import { image, page, t, type Doc, type Locale } from "@/lib/cms";
import { CertificateZoom } from "./halal-zoom";

const CARD = "rounded-card border border-arena-800 bg-arena-900 transition-[transform,border-color,box-shadow] duration-300";

const COPY = {
  es: {
    issuer: "Certifica",
    company: "Empresa certificada",
    plant: "Planta",
    scope: "Alcance",
    standards: "Normas aplicadas",
    valid: "Vigencia",
    expired: "Caducado el ",
    label: (n: string, by: string) => `Certificado halal ${n}, emitido por ${by}`,
    view: "Ver completo",
    close: "Cerrar",
  },
  en: {
    issuer: "Certifying body",
    company: "Certified company",
    plant: "Plant",
    scope: "Scope",
    standards: "Standards applied",
    valid: "Valid",
    expired: "Expired on ",
    label: (n: string, by: string) => `Halal certificate ${n}, issued by ${by}`,
    view: "View full size",
    close: "Close",
  },
} as const;

/** "2024-01-01" → "1 · 1 · 2024", as the source prints dates. */
function dots(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} · ${m} · ${y}`;
}

function Certificate({ cert, locale, today }: { cert: Doc; locale: Locale; today: string }) {
  const c = COPY[locale];
  const img = image(cert.image);
  const issuerShort = String(cert.issuer ?? "").split(",")[0];
  const label = c.label(cert.number, issuerShort);
  const expired = cert.validTo && cert.validTo < today;
  const rows: [string, string | undefined][] = [
    [c.issuer, cert.issuer],
    [c.company, cert.company],
    [c.plant, cert.plant],
    [c.scope, cert.scope],
    [c.standards, cert.standards],
    [c.valid, cert.validFrom && cert.validTo ? `${dots(cert.validFrom)} → ${dots(cert.validTo)}` : undefined],
  ];
  return (
    <div className={`${CARD} overflow-hidden`}>
      <div className="grid gap-0 md:grid-cols-[1.25fr_1fr]">
        <div className="p-6 md:p-9">
          <div className="mb-5 flex flex-wrap items-center gap-3">
            <span className="inline-flex h-7 items-center rounded-tag bg-arena-850 px-3 font-bold tabular">{cert.number}</span>
            {expired && (
              <span className="inline-flex h-7 items-center rounded-tag border border-brasa-300/40 px-3 text-sm font-semibold text-brasa-300">
                {c.expired}
                {dots(cert.validTo)}
              </span>
            )}
          </div>
          <h2 className="mb-5 text-xl md:text-2xl">{t(cert.species, locale)}</h2>
          <dl className="flex flex-col gap-3.5 text-base">
            {rows
              .filter(([, v]) => v)
              .map(([k, v]) => (
                <div key={k}>
                  <dt className="text-2xs font-bold tracking-[.14em] text-arena-650 uppercase">{k}</dt>
                  <dd className="text-arena-100">{v}</dd>
                </div>
              ))}
          </dl>
        </div>
        {img && <CertificateZoom src={img.src} label={label} viewLabel={c.view} closeLabel={c.close} />}
      </div>
    </div>
  );
}

export function HalalPage({ locale }: { locale: Locale }) {
  const doc = page("halal");
  if (!doc) return null;
  const today = new Date().toISOString().slice(0, 10);
  return (
    <>
      <section className="py-6 md:py-28 pb-0">
        <div className="container-bb">
          <h1 className="mb-5 max-w-[22ch] text-2xl leading-[1.1] md:text-[52px] md:leading-[1.06]">{t(doc.title, locale)}</h1>
          <p className="text-base text-arena-500 md:text-lg">{t(doc.intro, locale)}</p>
        </div>
      </section>
      <section className="py-6 md:py-28 pt-14 pb-0 md:pt-16">
        <div className="container-bb">
          <div className="flex flex-col gap-10">
            {(doc.certificates ?? []).map((cert: Doc) => (
              <Certificate key={cert.number} cert={cert} locale={locale} today={today} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
