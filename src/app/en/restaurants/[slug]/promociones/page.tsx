import { permanentRedirect } from "next/navigation";

// The source redirects the Spanish segment under /en to the English one.
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  permanentRedirect(`/en/restaurants/${slug}/offers`);
}
