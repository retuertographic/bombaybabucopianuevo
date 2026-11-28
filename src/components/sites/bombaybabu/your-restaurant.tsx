"use client";

import { cn } from "@/lib/utils";
import { useSiteState } from "./site-state";
import { FillImage, IMAGE_BG } from "./ui";

/** Photo of the visitor's chosen restaurant, next to "Reserva tu mesa". */
export function YourRestaurant({ label }: { label: string }) {
  const { restaurant } = useSiteState();
  return (
    <div className="relative min-h-[240px] md:min-h-[400px]">
      <div className={cn(IMAGE_BG, "absolute inset-0")}>
        <FillImage key={restaurant.slug} src={restaurant.image} alt={restaurant.name} sizes="(min-width: 768px) 570px, 100vw" />
      </div>
      <div className="absolute inset-x-0 bottom-0 h-3/5 scrim-card" />
      <p className="absolute bottom-5 left-5 md:bottom-6 md:left-6">
        <span className="block text-2xs font-bold tracking-[.16em] text-accent-light uppercase">{label}</span>
        <span className="font-display text-xl text-arena-50 md:text-2xl">{restaurant.name}</span>
      </p>
    </div>
  );
}
