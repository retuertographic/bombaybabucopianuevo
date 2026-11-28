import type { Metadata } from "next";
import { page } from "@/lib/cms";
import { seoMetadata } from "@/lib/seo";
import { GiftCardPage } from "@/components/sites/bombaybabu/pages/gift-card";

export const metadata: Metadata = seoMetadata(page("cupon"), "en", "/en/gift-card");

export default function Page() {
  return <GiftCardPage locale="en" />;
}
