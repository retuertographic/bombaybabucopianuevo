// Contact form rules ported from the source (shared by the client form and /api/contacto).
import type { Locale } from "@/lib/routes";

export const ERRORS = {
  es: {
    name: "Dinos cómo te llamas.",
    email: "Revisa el email, parece que falta algo.",
    dialCode: "El prefijo va con «+» y de uno a cuatro dígitos, como +34.",
    phone: "Ese teléfono no parece completo.",
    restaurant: "Elige el restaurante.",
    message: "Cuéntanos un poco más, con al menos diez caracteres.",
  },
  en: {
    name: "Let us know your name.",
    email: "Check the email, something seems to be missing.",
    dialCode: "The country code starts with «+» and has one to four digits, like +34.",
    phone: "That phone number looks incomplete.",
    restaurant: "Pick the restaurant.",
    message: "Tell us a bit more, at least ten characters.",
  },
} as const;

export const DIAL_CODES = ["+34", "+44", "+49", "+33", "+39", "+31", "+351", "+353", "+32", "+41", "+46", "+47", "+45", "+48", "+1"];
export const OTHER = "__otro";
export const DEFAULT_DIAL = "+34";

type Field = keyof (typeof ERRORS)["es"];
export type Errors = Partial<Record<Field, string>>;

/* ---- Helpers ported from the source form library ---- */
export const digitsOnly = (s: string) => s.replace(/\D/g, "");
export const cleanName = (s: string) => s.replace(/\s+/g, " ").trim();
export const cleanEmail = (s: string) => s.trim().toLowerCase();
export function cleanDialCode(s: string) {
  const d = s.replace(/[^\d]/g, "").replace(/^00/, "");
  return d ? `+${d.slice(0, 4)}` : "";
}
export function stripDialCode(phone: string, dial: string) {
  const p = digitsOnly(phone);
  const d = digitsOnly(dial);
  if (!d || !p.startsWith(d)) return p;
  const rest = p.slice(d.length);
  return rest.length >= 7 ? rest : p;
}
const phoneLength = (dial: string) => (digitsOnly(dial) === "34" ? { min: 9, max: 9 } : { min: 7, max: 15 });
export function formatPhone(s: string) {
  const d = digitsOnly(s).slice(0, 15);
  return d.length === 9 ? `${d.slice(0, 3)} ${d.slice(3, 5)} ${d.slice(5, 7)} ${d.slice(7)}` : d.replace(/(\d{3})(?=\d)/g, "$1 ").trim();
}
// Same pattern zod's z.email() uses.
const EMAIL = /^(?!\.)(?!.*\.\.)([A-Za-z0-9_'+\-.]*)[A-Za-z0-9_+-]@([A-Za-z0-9][A-Za-z0-9-]*\.)+[A-Za-z]{2,}$/;

export type Values = { name: string; email: string; dialCode: string; phone: string; message: string; restaurant: string };

export function validate(v: Values, locale: Locale): { ok: true; data: Values } | { ok: false; errors: Errors } {
  const m = ERRORS[locale];
  const errors: Errors = {};
  const name = cleanName(v.name);
  if (name.length < 2 || name.length > 80) errors.name = m.name;
  const email = cleanEmail(v.email);
  if (!EMAIL.test(email) || email.length > 160) errors.email = m.email;
  const dialCode = cleanDialCode(v.dialCode);
  if (!/^\+\d{1,4}$/.test(dialCode)) errors.dialCode = m.dialCode;
  if (!v.restaurant) errors.restaurant = m.restaurant;
  const message = v.message.trim();
  if (message.length < 10 || message.length > 1000) errors.message = m.message;
  if (Object.keys(errors).length) return { ok: false, errors };
  // The phone check only runs once every other field is valid (as on the source).
  const phone = v.phone ? stripDialCode(v.phone, dialCode) : "";
  if (phone) {
    const { min, max } = phoneLength(dialCode);
    if (phone.length < min || phone.length > max) return { ok: false, errors: { phone: m.phone } };
  }
  return { ok: true, data: { ...v, name, email, dialCode, phone, message } };
}

