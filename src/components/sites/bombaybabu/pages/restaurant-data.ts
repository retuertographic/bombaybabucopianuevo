import "server-only";
import { deref, offers, restaurantBySlug, restaurants, type Doc, type Locale } from "@/lib/cms";

export function restaurantSlugs(): string[] {
  return restaurants().map((r) => r.slug.current as string);
}

export function getRestaurant(slug: string): Doc | undefined {
  return restaurantBySlug(slug);
}

/** Active offers for a restaurant: its own plus those marked "everywhere". */
export function restaurantOffers(r: Doc): Doc[] {
  const own = ((r.offers ?? []) as { _ref: string }[]).map((ref) => deref(ref)).filter(Boolean) as Doc[];
  const everywhere = offers().filter((o) => o.everywhere && !own.some((x) => x._id === o._id));
  return [...own, ...everywhere].filter((o) => o.active !== false);
}

/** "922705092" → "922 70 50 92" (as printed on the source). */
export function formatPhone(n: string | undefined): string {
  const d = (n ?? "").replace(/\D/g, "");
  return d.length === 9 ? `${d.slice(0, 3)} ${d.slice(3, 5)} ${d.slice(5, 7)} ${d.slice(7)}` : (n ?? "");
}

export function phoneDigits(n: string | undefined): string {
  return (n ?? "").replace(/\D/g, "");
}

export function hoursText(r: Doc, locale: Locale): string {
  const { opens, closes } = r.openingHours ?? { opens: "13:00", closes: "23:30" };
  return locale === "es" ? `Todos los días, de ${opens} a ${closes}` : `Every day, ${opens} to ${closes}`;
}
