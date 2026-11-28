import type { Metadata } from "next";
import { homePage } from "@/lib/cms";
import { seoMetadata } from "@/lib/seo";
import { HomePage } from "@/components/sites/bombaybabu/sections";

export const metadata: Metadata = seoMetadata(homePage(), "en", "/en");

export default function Page() {
  return <HomePage locale="en" />;
}
