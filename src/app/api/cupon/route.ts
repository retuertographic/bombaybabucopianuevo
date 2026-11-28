// Local stand-in for the source's POST /api/cupon (gift card order).
// TODO: this must be wired to the real payment provider (the source hands the
// order to Redsys from /cupon/pago and e-mails the card once paid). It only
// validates the payload and returns the order code; nothing is charged, stored
// or sent to any third party.
import { siteSettings } from "@/lib/cms";
import { giftCardCode, validateGift, type GiftForm } from "@/components/sites/bombaybabu/pages/tx-validate";

export async function POST(request: Request) {
  let body: Partial<GiftForm> & { code?: string; locale?: string };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "datos-invalidos" }, { status: 400 });
  }
  const locale = body.locale === "en" ? "en" : "es";
  const gc = siteSettings().giftCard ?? {};
  const rules = { amounts: gc.amounts ?? [30, 60, 120], min: gc.minAmount ?? 30, max: gc.maxAmount ?? 500 };
  const form: GiftForm = {
    amount: Number(body.amount),
    recipientName: String(body.recipientName ?? ""),
    recipientEmail: String(body.recipientEmail ?? ""),
    recipientDialCode: String(body.recipientDialCode ?? ""),
    recipientPhone: String(body.recipientPhone ?? ""),
    message: String(body.message ?? ""),
    name: String(body.name ?? ""),
    email: String(body.email ?? ""),
    acceptsTerms: body.acceptsTerms === true,
  };
  const v = validateGift(form, locale, rules);
  if (!v.ok) return Response.json({ error: "datos-invalidos", fields: v.errors }, { status: 400 });
  const code = /^BB-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(String(body.code)) ? String(body.code) : giftCardCode();
  return Response.json({ code, payment: "not-configured" });
}
