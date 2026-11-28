import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { seoMetadata } from "@/lib/seo";
import { RestaurantOffers, offersMeta } from "@/components/sites/bombaybabu/pages/restaurant-offers";
import { getRestaurant, restaurantSlugs } from "@/components/sites/bombaybabu/pages/restaurant-data";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return restaurantSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const r = getRestaurant(slug);
  if (!r) return {};
  const meta = offersMeta(r, "es");
  return { ...seoMetadata(undefined, "es", `/restaurantes/${slug}/promociones`, meta.title), description: meta.description };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const r = getRestaurant(slug);
  if (!r) notFound();
  return <RestaurantOffers restaurant={r} locale="es" />;
}
