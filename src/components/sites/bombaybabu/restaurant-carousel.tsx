"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { href } from "@/lib/routes";
import { useSiteState } from "./site-state";
import { ArrowUpRightIcon } from "./icons";
import { FillImage, IMAGE_BG, SiteLink } from "./ui";

const SLIDE_MS = 5000; // matches the source's progress animation (5s)

export function RestaurantCarousel() {
  const { restaurants: RESTAURANTS, locale, dict } = useSiteState();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const t = window.setTimeout(() => setIndex((i) => (i + 1) % RESTAURANTS.length), SLIDE_MS);
    return () => window.clearTimeout(t);
  }, [index, RESTAURANTS.length]);

  const r = RESTAURANTS[index];

  return (
    <div
      className="relative order-1 min-h-[320px] overflow-hidden rounded-card border border-arena-800 md:min-h-[560px] lg:order-2"
      aria-roledescription={dict.carousel.label}
      aria-live="polite"
    >
      {RESTAURANTS.map((item, i) => (
        <div
          key={item.slug}
          aria-hidden={i !== index}
          className={cn(IMAGE_BG, "absolute inset-0", i === index ? "opacity-100" : "opacity-0")}
        >
          <FillImage src={item.image} alt={item.name} sizes="(min-width: 1024px) 560px, 100vw" />
        </div>
      ))}
      <div className="absolute inset-x-0 bottom-0 h-3/5 scrim-card" />
      <div className="absolute inset-x-0 bottom-0 p-6 md:p-8">
        <SiteLink href={href("restaurant", locale, r.slug)} className="group block">
          <h3 className="text-xl text-arena-50 md:text-2xl">{r.name}</h3>
          <p className="mt-1 flex items-center gap-2 text-base text-arena-300 md:text-lg">
            <span>
              {r.area} • {r.town}
            </span>
            <ArrowUpRightIcon size={16} className="opacity-0 transition-opacity group-hover:opacity-100" />
          </p>
        </SiteLink>
        <div className="mt-5 flex items-center gap-2" role="tablist" aria-label={dict.carousel.restaurants}>
          {RESTAURANTS.map((item, i) => (
            <button
              key={item.slug}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={item.short}
              title={item.short}
              onClick={() => setIndex(i)}
              className="group/tab -my-3 flex-1 py-3"
            >
              <span className="block h-1.5 overflow-hidden rounded-pill bg-arena-100/25 group-hover/tab:bg-arena-100/40">
                {i === index && (
                  <span
                    key={`fill-${index}`}
                    className="block h-full rounded-pill bg-accent-light [animation:rellenar_linear_forwards]"
                    style={{ animationDuration: `${SLIDE_MS}ms` }}
                  />
                )}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
