import type { Metadata } from "next";
import { page } from "@/lib/cms";
import { seoMetadata } from "@/lib/seo";
import { OrderPage } from "@/components/sites/bombaybabu/pages/order";

export const metadata: Metadata = seoMetadata(page("pedir"), "en", "/en/order");

export default function Page() {
  return <OrderPage locale="en" />;
}
