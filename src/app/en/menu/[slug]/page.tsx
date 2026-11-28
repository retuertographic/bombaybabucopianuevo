import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { menuBySlug, t } from "@/lib/cms";
import { seoMetadata } from "@/lib/seo";
import { MenuDetail } from "@/components/sites/bombaybabu/pages/menu-detail";
import { menuSlugs } from "@/components/sites/bombaybabu/pages/menu-data";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return menuSlugs("en").map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const menu = menuBySlug(slug, "en");
  if (!menu) return {};
  return seoMetadata(menu, "en", `/en/menu/${slug}`, t(menu.title, "en"));
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const menu = menuBySlug(slug, "en");
  if (!menu) notFound();
  return <MenuDetail menu={menu} locale="en" />;
}
