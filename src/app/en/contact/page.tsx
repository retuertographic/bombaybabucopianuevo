import type { Metadata } from "next";
import { page } from "@/lib/cms";
import { seoMetadata } from "@/lib/seo";
import { ContactPage } from "@/components/sites/bombaybabu/pages/contact";

export const metadata: Metadata = seoMetadata(page("contacto"), "en", "/en/contact");

export default function Page() {
  return <ContactPage locale="en" />;
}
