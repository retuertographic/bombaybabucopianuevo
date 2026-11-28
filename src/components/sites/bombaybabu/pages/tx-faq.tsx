// "Preguntas frecuentes" block of the book / order / gift card pages (CMS `faq`),
// with the same FAQPage JSON-LD the source emits.
import { t, type Doc, type Locale } from "@/lib/cms";

export function TxFaq({ faq, locale }: { faq: Doc[] | undefined; locale: Locale }) {
  const items = (faq ?? []).map((f) => ({ q: t(f.question, locale), a: t(f.answer, locale) }));
  if (!items.length) return null;
  const ld = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((i) => ({ "@type": "Question", name: i.q, acceptedAnswer: { "@type": "Answer", text: i.a } })),
  };
  return (
    <section className="py-6 pt-0 md:py-28">
      <div className="container-bb" data-reveal="">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
        <h2 className="mb-4 text-2xl md:text-[46px] md:leading-[1.06]">
          {locale === "es" ? "Preguntas frecuentes" : "Frequently asked questions"}
        </h2>
        <div className="mt-4">
          <div className="divide-y divide-arena-800/70 border-t border-arena-800/70">
            {items.map((i) => (
              <details key={i.q} className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 font-semibold md:text-lg [&::-webkit-details-marker]:hidden">
                  {i.q}
                  <span
                    aria-hidden="true"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-pill border border-arena-700 text-arena-500 transition-transform group-open:rotate-45 group-open:border-accent-light group-open:text-accent-light"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <path d="M12 5v14M5 12h14" />
                    </svg>
                  </span>
                </summary>
                <p className="pb-5 text-base text-arena-500">{i.a}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
