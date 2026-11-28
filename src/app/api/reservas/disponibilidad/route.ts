// Local stand-in for the source's /api/reservas/disponibilidad.
// TODO: wire to the real table-booking provider's availability API. For now it
// returns every slot as free, using the restaurant's CMS opening hours and the
// same rules as the source (15-minute slots, today from one hour from now,
// bookable up to 13 days ahead, online bookings up to 20 guests).
import type { NextRequest } from "next/server";
import { restaurantBySlug } from "@/lib/cms";
import { BOOKING_DAYS, addDays, bookingSlots, todayCanary } from "@/components/sites/bombaybabu/pages/tx-validate";

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams;
  const slug = q.get("restaurant") ?? "";
  const date = q.get("date") ?? "";
  const partySize = Number(q.get("partySize"));
  const r = restaurantBySlug(slug);
  if (!r) return Response.json({ error: "restaurante-invalido" }, { status: 400 });
  const today = todayCanary();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date < today || date > addDays(today, BOOKING_DAYS))
    return Response.json({ error: "fecha-invalida" }, { status: 400 });
  if (!Number.isInteger(partySize) || partySize < 1) return Response.json({ error: "datos-invalidos" }, { status: 400 });
  if (partySize > 20) return Response.json({ error: "grupo-grande" }, { status: 400 });
  const hours = { opens: r.openingHours?.opens ?? "13:00", closes: r.openingHours?.closes ?? "23:30" };
  return Response.json({ restaurant: slug, date, partySize, slots: bookingSlots(date, hours) });
}
