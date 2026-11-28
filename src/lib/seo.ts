import type { Metadata } from "next";
import { t, type Doc, type Locale } from "./cms";
import { alternate } from "./routes";

/** Metadata from a CMS document's `seo` field, with hreflang alternates. */
export function seoMetadata(doc: Doc | undefined, locale: Locale, path: string, fallbackTitle = ""): Metadata {
  const title = t(doc?.seo?.title, locale) || fallbackTitle;
  const description = t(doc?.seo?.description, locale) || undefined;
  return {
    title: { absolute: title ? `${title} | Bombay Babu` : "Bombay Babu" },
    description,
    robots: doc?.seo?.noIndex ? { index: false } : undefined,
    alternates: {
      canonical: path,
      languages: { es: alternate(path, "es"), en: alternate(path, "en") },
    },
  };
}
