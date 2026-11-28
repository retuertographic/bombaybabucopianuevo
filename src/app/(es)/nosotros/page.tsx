import type { Metadata } from "next";
import { page } from "@/lib/cms";
import { seoMetadata } from "@/lib/seo";
import { AboutPage } from "@/components/sites/bombaybabu/pages/about";

export const metadata: Metadata = seoMetadata(page("nosotros"), "es", "/nosotros");

export default function Page() {
  return <AboutPage locale="es" />;
}
