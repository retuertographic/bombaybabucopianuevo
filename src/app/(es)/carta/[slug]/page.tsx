import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { menuBySlug, t } from "@/lib/cms";
import { seoMetadata } from "@/lib/seo";
import { MenuDetail } from "@/components/sites/bombaybabu/pages/menu-detail";
import { menuSlugs } from "@/components/sites/bombaybabu/pages/menu-data";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return menuSlugs("es").map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const menu = menuBySlug(slug, "es");
  if (!menu) return {};
  return seoMetadata(menu, "es", `/carta/${slug}`, t(menu.title, "es"));
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const menu = menuBySlug(slug, "es");
  if (!menu) notFound();
  return <MenuDetail menu={menu} locale="es" />;
}
