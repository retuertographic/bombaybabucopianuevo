import type { Metadata } from "next";
import { page } from "@/lib/cms";
import { seoMetadata } from "@/lib/seo";
import { RestaurantsIndex } from "@/components/sites/bombaybabu/pages/restaurants-index";

export const metadata: Metadata = seoMetadata(page("restaurantes"), "en", "/en/restaurants");

export default function Page() {
  return <RestaurantsIndex locale="en" />;
}
