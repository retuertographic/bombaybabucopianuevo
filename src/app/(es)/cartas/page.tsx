import type { Metadata } from "next";
import { page } from "@/lib/cms";
import { seoMetadata } from "@/lib/seo";
import { MenusIndex } from "@/components/sites/bombaybabu/pages/menus-index";

export const metadata: Metadata = seoMetadata(page("cartas"), "es", "/cartas");

export default function Page() {
  return <MenusIndex locale="es" />;
}
