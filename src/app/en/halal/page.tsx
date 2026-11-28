import type { Metadata } from "next";
import { page } from "@/lib/cms";
import { seoMetadata } from "@/lib/seo";
import { HalalPage } from "@/components/sites/bombaybabu/pages/halal";

// Re-render daily so the "expired" badges follow the current date.
export const revalidate = 86400;

export const metadata: Metadata = seoMetadata(page("halal"), "en", "/en/halal");

export default function Page() {
  return <HalalPage locale="en" />;
}
