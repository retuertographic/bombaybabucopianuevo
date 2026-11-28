import { restaurants } from "@/lib/cms";
import { validate, type Values } from "@/components/sites/bombaybabu/pages/contact-validation";

// Local stand-in for the source's contact endpoint: validates the payload with the same
// rules as the form and answers like the real one, without contacting any third party.
// TODO: wire this to a real e-mail provider (or the restaurants' inbox) before going live.
export async function POST(request: Request) {
  let body: Partial<Values> & { locale?: string };
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "invalid-json" }, { status: 400 });
  }
  const locale = body.locale === "en" ? "en" : "es";
  const values: Values = {
    name: String(body.name ?? ""),
    email: String(body.email ?? ""),
    dialCode: String(body.dialCode ?? ""),
    phone: String(body.phone ?? ""),
    message: String(body.message ?? ""),
    restaurant: String(body.restaurant ?? ""),
  };
  if (values.restaurant && !restaurants().some((r) => r.slug?.current === values.restaurant)) values.restaurant = "";
  const result = validate(values, locale);
  if (!result.ok) return Response.json({ ok: false, fields: result.errors }, { status: 422 });
  return Response.json({ ok: true });
}
