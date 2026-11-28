import type { Metadata } from "next";
import { page } from "@/lib/cms";
import { seoMetadata } from "@/lib/seo";
import { BookPage } from "@/components/sites/bombaybabu/pages/book";

export const metadata: Metadata = seoMetadata(page("reservar"), "en", "/en/book");

export default function Page() {
  return <BookPage locale="en" />;
}
