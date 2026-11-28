import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { seoMetadata } from "@/lib/seo";
import { RestaurantDetail } from "@/components/sites/bombaybabu/pages/restaurant-detail";
import { getRestaurant, restaurantSlugs } from "@/components/sites/bombaybabu/pages/restaurant-data";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return restaurantSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const r = getRestaurant(slug);
  return r ? seoMetadata(r, "en", `/en/restaurants/${slug}`, r.name) : {};
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const r = getRestaurant(slug);
  if (!r) notFound();
  return <RestaurantDetail restaurant={r} locale="en" />;
}
