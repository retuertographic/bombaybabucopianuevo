// Local stand-in for the source's POST /api/reservas (table booking).
// TODO: this must be wired to the real booking provider (and confirmation
// e-mail). It only validates the payload and answers like the source; nothing
// is stored or sent to any third party.
import { restaurantBySlug } from "@/lib/cms";
import { encodeBookingId } from "@/components/sites/bombaybabu/pages/book-booking-id";
import {
  BOOKING_DAYS,
  addDays,
  bookingSlots,
  cleanName,
  todayCanary,
  validateGuest,
  type Guest,
} from "@/components/sites/bombaybabu/pages/tx-validate";

type Body = { restaurant?: string; date?: string; time?: string; partySize?: number; guest?: Partial<Guest>; locale?: string };

export async function POST(request: Request) {
  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return Response.json({ error: "datos-invalidos" }, { status: 400 });
  }
  const locale = body.locale === "en" ? "en" : "es";
  const r = restaurantBySlug(String(body.restaurant ?? ""));
  if (!r) return Response.json({ error: "datos-invalidos" }, { status: 400 });
  const date = String(body.date ?? "");
  const today = todayCanary();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date > addDays(today, BOOKING_DAYS))
    return Response.json({ error: "fecha-invalida" }, { status: 400 });
  if (date < today) return Response.json({ error: "fecha-pasada" }, { status: 400 });
  const partySize = Number(body.partySize);
  if (!Number.isInteger(partySize) || partySize < 1) return Response.json({ error: "datos-invalidos" }, { status: 400 });
  if (partySize > 20) return Response.json({ error: "grupo-grande" }, { status: 400 });
  const hours = { opens: r.openingHours?.opens ?? "13:00", closes: r.openingHours?.closes ?? "23:30" };
  const time = String(body.time ?? "");
  if (!bookingSlots(date, hours).some((s) => s.time === time && s.free))
    return Response.json({ error: "hueco-ocupado" }, { status: 409 });
  const g = body.guest ?? {};
  const guest: Guest = {
    firstName: String(g.firstName ?? ""),
    lastName: String(g.lastName ?? ""),
    dialCode: String(g.dialCode ?? ""),
    phone: String(g.phone ?? ""),
    email: String(g.email ?? ""),
    notes: String(g.notes ?? ""),
  };
  const v = validateGuest(guest, locale);
  if (!v.ok) return Response.json({ error: "datos-invalidos", campos: v.errors }, { status: 400 });
  const id = encodeBookingId({ r: r.slug.current, d: date, t: time, p: partySize, n: cleanName(guest.firstName) });
  return Response.json({ id });
}
