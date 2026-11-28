"use client";

// Order channel cards for the visitor's selected restaurant (changes live when
// the restaurant is changed from the header picker). A channel without URL in
// the CMS shows a disabled "Pedir ahora", as on the source.
import type { Locale } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { useSiteState } from "../site-state";
import { FillImage, IMAGE_BG } from "../ui";

export type OrderChannel = {
  id: string;
  name: string;
  text: string;
  url: string | null;
  featured: boolean;
  photo: string | null;
  alt: string;
};

// The source also adds border-accent-light/50 to the recommended card, but its
// border-arena-800 wins in the cascade, so no accent border is visible there.
const CARD = "rounded-card border border-arena-800 bg-arena-900 transition-[transform,border-color,box-shadow] duration-300";

export function OrderChannels({
  locale,
  title,
  intro,
  channels,
}: {
  locale: Locale;
  title: string;
  intro: string;
  channels: Record<string, OrderChannel[]>;
}) {
  const { restaurant } = useSiteState();
  const list = channels[restaurant.slug] ?? [];
  const es = locale === "es";
  return (
    <section className="py-6 md:py-28">
      <div className="container-bb">
        <h1 className="mb-4 text-2xl leading-[1.1] md:text-[52px] md:leading-[1.06]">{title}</h1>
        <p className="text-base text-arena-500 md:text-lg">{intro}</p>
        <ul className="mt-10 grid gap-5 md:grid-cols-3">
          {list.map((c) => (
            <li key={c.id}>
              <div className={cn(CARD, "flex h-full flex-col overflow-hidden")}>
                <div className="relative aspect-16/10">
                  <div className={cn(IMAGE_BG, "absolute inset-0")}>
                    {c.photo && <FillImage src={c.photo} alt={c.alt} sizes="(min-width: 768px) 33vw, 100vw" />}
                  </div>
                  {c.featured && (
                    <span className="absolute top-4 left-4 inline-flex h-5.5 items-center rounded-[5px] bg-accent px-2.5 text-2xs font-semibold text-accent-fg">
                      {es ? "Recomendado" : "Recommended"}
                    </span>
                  )}
                </div>
                <div className="flex flex-1 flex-col p-5 md:p-6">
                  <h2 className="mb-1.5 text-lg md:text-xl">{c.name}</h2>
                  <p className="mb-5 text-base text-arena-500">{c.text}</p>
                  <div className="mt-auto">
                    {c.url ? (
                      <a
                        href={c.url}
                        target="_blank"
                        rel="noopener"
                        className={cn(
                          "inline-flex h-12 w-full items-center justify-center rounded-button border-[1.5px] px-6 text-md font-semibold no-underline! transition-colors",
                          c.featured
                            ? "border-transparent bg-accent text-accent-fg hover:bg-accent-hover"
                            : "border-arena-600 hover:border-arena-500",
                        )}
                      >
                        {es ? "Pedir ahora" : "Order now"}
                      </a>
                    ) : (
                      <span
                        aria-disabled="true"
                        className="inline-flex h-12 w-full cursor-not-allowed items-center justify-center rounded-button border-[1.5px] border-arena-600 px-6 text-md font-semibold text-arena-500 opacity-[.55]"
                      >
                        {es ? "Pedir ahora" : "Order now"}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
