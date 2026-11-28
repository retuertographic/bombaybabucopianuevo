// Local stand-in for the source's POST /api/grupos (events and groups enquiry).
// TODO: this must be wired to the real e-mail / CRM provider that notifies the
// restaurant. It only validates the payload; nothing is sent to any third party.
import { restaurantBySlug } from "@/lib/cms";
import { validateGroup, type GroupForm } from "@/components/sites/bombaybabu/pages/tx-validate";

export async function POST(request: Request) {
  let body: Partial<GroupForm> & { locale?: string };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "datos-invalidos" }, { status: 400 });
  }
  const locale = body.locale === "en" ? "en" : "es";
  const form: GroupForm = {
    email: String(body.email ?? ""),
    firstName: String(body.firstName ?? ""),
    lastName: String(body.lastName ?? ""),
    dialCode: String(body.dialCode ?? ""),
    phone: String(body.phone ?? ""),
    occasion: String(body.occasion ?? ""),
    partySize: String(body.partySize ?? ""),
    restaurant: restaurantBySlug(String(body.restaurant ?? "")) ? String(body.restaurant) : "",
    date: String(body.date ?? ""),
    time: String(body.time ?? ""),
    flexible: body.flexible === true,
    notes: String(body.notes ?? ""),
  };
  const v = validateGroup(form, locale);
  if (!v.ok) return Response.json({ error: "datos-invalidos", fields: v.errors }, { status: 400 });
  return Response.json({ ok: true });
}
