import type { Metadata } from "next";
import { page } from "@/lib/cms";
import { seoMetadata } from "@/lib/seo";
import { LegalPage } from "@/components/sites/bombaybabu/pages/legal-page";

export const metadata: Metadata = seoMetadata(page("privacidad"), "en", "/en/privacy");

export default function Page() {
  return <LegalPage slug="privacidad" locale="en" />;
}
