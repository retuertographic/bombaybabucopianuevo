// "Contacto" / "Contact" (CMS page `contacto`): intro, contact form and FAQ.
import { page, restaurants, t, type Locale } from "@/lib/cms";
import { href } from "@/lib/routes";
import { SiteLink } from "../ui";
import { ContactForm } from "./contact-form";

const COPY = {
  es: {
    before: "Para reservar mesa o preparar una comida de grupo, lo más rápido son",
    link: "los formularios de reserva",
    after: ". Para lo demás, alergias, facturas o un cupón que no llegó, llama al restaurante o escríbenos.",
    faq: "Preguntas frecuentes",
  },
  en: {
    before: "To book a table or arrange a group meal, the quickest way is",
    link: "the booking forms",
    after: ". For everything else, allergies, invoices or a gift card that never arrived, call the restaurant or write to us.",
    faq: "Frequently asked questions",
  },
} as const;

export function ContactPage({ locale }: { locale: Locale }) {
  const doc = page("contacto");
  const c = COPY[locale];
  const faq = ((doc?.faq ?? []) as { question: never; answer: never }[]).map((f) => ({
    q: t(f.question, locale),
    a: t(f.answer, locale),
  }));
  const phones = Object.fromEntries(restaurants().map((r) => [r.slug.current as string, String(r.phone ?? "")]));
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };

  return (
    <>
      <section className="py-6 md:py-28 ">
        <div className="container-bb">
          <h1 className="mb-4 text-2xl leading-[1.1] md:text-[52px] md:leading-[1.06]">{t(doc?.title, locale)}</h1>
          <p className="text-base text-arena-500 md:text-lg">
            {c.before}{" "}
            <SiteLink className="text-accent-light hover:text-ambar-500" href={href("book", locale)}>
              {c.link}
            </SiteLink>
            {c.after}
          </p>
          <ContactForm locale={locale} phones={phones} />
        </div>
      </section>
      {faq.length > 0 && (
        <section className="py-6 md:py-28 pt-0">
          <div className="container-bb" data-reveal="">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
            <h2 className="mb-4 text-2xl md:text-[46px] md:leading-[1.06]">{c.faq}</h2>
            <div className="mt-4">
              <div className="divide-y divide-arena-800/70 border-t border-arena-800/70">
                {faq.map((f, i) => (
                  <details key={i} className="group">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 font-semibold md:text-lg [&::-webkit-details-marker]:hidden">
                      {f.q}
                      <span
                        aria-hidden="true"
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-pill border border-arena-700 text-arena-500 transition-transform group-open:rotate-45 group-open:border-accent-light group-open:text-accent-light"
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                          <path d="M12 5v14M5 12h14" />
                        </svg>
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
