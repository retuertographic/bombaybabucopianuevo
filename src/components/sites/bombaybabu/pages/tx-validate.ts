// Validation and formatting helpers shared by the booking, groups and gift card
// forms (client) and their local route handlers (server). Mirrors the source's rules.
// Pure functions only: safe to import from client and server code.

export const DEFAULT_DIAL_CODE = "+34";

export const DIAL_CODES = [
  "+34",
  "+44",
  "+49",
  "+33",
  "+39",
  "+31",
  "+351",
  "+353",
  "+32",
  "+41",
  "+46",
  "+47",
  "+45",
  "+48",
  "+1",
];

export const isListedDialCode = (c: string) => DIAL_CODES.includes(c);

export const digitsOnly = (s: string) => s.replace(/\D/g, "");
export const cleanName = (s: string) => s.replace(/\s+/g, " ").trim();
export const cleanEmail = (s: string) => s.trim().toLowerCase();
const DIAL_CODE_PATTERN = /^\+\d{1,4}$/;

export function cleanDialCode(s: string): string {
  const d = s.replace(/[^\d]/g, "").replace(/^00/, "");
  return d ? `+${d.slice(0, 4)}` : "";
}

export function stripDialCode(phone: string, dialCode: string): string {
  const p = digitsOnly(phone);
  const c = digitsOnly(dialCode);
  if (!c || !p.startsWith(c)) return p;
  const rest = p.slice(c.length);
  return rest.length >= 7 ? rest : p;
}

export function phoneLength(dialCode: string) {
  return digitsOnly(dialCode) === "34" ? { min: 9, max: 9 } : { min: 7, max: 15 };
}

/** "612345678" → "612 34 56 78"; other lengths in groups of three. */
export function formatPhone(s: string): string {
  const d = digitsOnly(s).slice(0, 15);
  return d.length === 9
    ? `${d.slice(0, 3)} ${d.slice(3, 5)} ${d.slice(5, 7)} ${d.slice(7)}`
    : d.replace(/(\d{3})(?=\d)/g, "$1 ").trim();
}

/** Restaurant landline as shown on the source ("922 71 94 63"). */
export const formatLandline = (p: string) => `${p.slice(0, 3)} ${p.slice(3, 5)} ${p.slice(5, 7)} ${p.slice(7)}`;
export const telHref = (p: string) => `tel:+34${p}`;

export const validName = (s: string) => {
  const n = cleanName(s);
  return n.length >= 2 && n.length <= 80;
};

export function validEmail(s: string): boolean {
  const e = cleanEmail(s);
  return e.length <= 160 && /^(?!\.)(?!.*\.\.)([A-Za-z0-9_'+\-.]*)[A-Za-z0-9_+-]@([A-Za-z0-9][A-Za-z0-9-]*\.)+[A-Za-z]{2,}$/.test(e);
}

export const validDialCode = (s: string) => DIAL_CODE_PATTERN.test(cleanDialCode(s));

export function validPhone(phone: string, dialCode: string): boolean {
  const { min, max } = phoneLength(dialCode);
  const n = stripDialCode(phone, dialCode).length;
  return n >= min && n <= max;
}

export type Errors = Record<string, string>;
type Locale = "es" | "en";

/* ---------- Booking guest details ---------- */

const GUEST_MSG = {
  es: {
    firstName: "Dinos cómo te llamas.",
    lastName: "Nos faltan tus apellidos.",
    phoneFormat: "Ese teléfono no parece completo.",
    emailFormat: "Revisa el email, parece que falta algo.",
    notes: "Las notas no pueden pasar de 500 caracteres.",
    dialCode: "El prefijo va con «+» y de uno a cuatro dígitos, como +34.",
  },
  en: {
    firstName: "Let us know your name.",
    lastName: "We are missing your surname.",
    phoneFormat: "That phone number looks incomplete.",
    emailFormat: "Check the email, something seems to be missing.",
    notes: "Notes cannot go over 500 characters.",
    dialCode: "The country code starts with «+» and has one to four digits, like +34.",
  },
};

export type Guest = { firstName: string; lastName: string; dialCode: string; phone: string; email: string; notes: string };

/**
 * As on the source, the phone length check only runs once every other field is
 * valid (the schema refinement is skipped while there are field errors).
 */
export function validateGuest(g: Guest, locale: Locale): { ok: true } | { ok: false; errors: Errors } {
  const m = GUEST_MSG[locale];
  const errors: Errors = {};
  if (!validName(g.firstName)) errors.firstName = m.firstName;
  if (!validName(g.lastName)) errors.lastName = m.lastName;
  if (!validDialCode(g.dialCode)) errors.dialCode = m.dialCode;
  if (!validEmail(g.email)) errors.email = m.emailFormat;
  if (g.notes.trim().length > 500) errors.notes = m.notes;
  if (Object.keys(errors).length === 0 && !validPhone(g.phone, g.dialCode)) errors.phone = m.phoneFormat;
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true };
}

/* ---------- Events and groups enquiry ---------- */

export const OCCASIONS = ["cumpleanos", "empresa", "familiar", "despedida", "otra"] as const;
export const OCCASION_LABEL: Record<string, Record<Locale, string>> = {
  cumpleanos: { es: "Cumpleaños", en: "Birthday" },
  empresa: { es: "Comida de empresa", en: "Company meal" },
  familiar: { es: "Celebración familiar", en: "Family celebration" },
  despedida: { es: "Despedida", en: "Farewell party" },
  otra: { es: "Otra", en: "Other" },
};

const GROUP_MSG = {
  es: {
    email: "Revisa el email, parece que falta algo.",
    firstName: "Dinos cómo te llamas.",
    lastName: "Nos faltan tus apellidos.",
    dialCode: "El prefijo va con «+» y de uno a cuatro dígitos, como +34.",
    phone: "Ese teléfono no parece completo.",
    occasion: "Elige el tipo de celebración.",
    partySize: "Dinos cuántos sois, de 10 a 120.",
    restaurant: "Elige el restaurante.",
    date: "Revisa la fecha.",
    notes: "El mensaje no puede pasar de 500 caracteres.",
  },
  en: {
    email: "Check the email, something seems to be missing.",
    firstName: "Let us know your name.",
    lastName: "We are missing your surname.",
    dialCode: "The country code starts with «+» and has one to four digits, like +34.",
    phone: "That phone number looks incomplete.",
    occasion: "Pick the kind of gathering.",
    partySize: "Tell us how many you are, from 10 to 120.",
    restaurant: "Pick the restaurant.",
    date: "Check the date.",
    notes: "The message cannot go over 500 characters.",
  },
};

export type GroupForm = {
  email: string;
  firstName: string;
  lastName: string;
  dialCode: string;
  phone: string;
  occasion: string;
  partySize: string;
  restaurant: string;
  date: string;
  time: string;
  flexible: boolean;
  notes: string;
};

export const GROUP_EVENT_FIELDS = ["occasion", "partySize", "restaurant", "date"];

export function validateGroup(f: GroupForm, locale: Locale): { ok: true } | { ok: false; errors: Errors } {
  const m = GROUP_MSG[locale];
  const errors: Errors = {};
  if (!validEmail(f.email)) errors.email = m.email;
  if (!validName(f.firstName)) errors.firstName = m.firstName;
  if (!validName(f.lastName)) errors.lastName = m.lastName;
  if (!validDialCode(f.dialCode)) errors.dialCode = m.dialCode;
  if (!(OCCASIONS as readonly string[]).includes(f.occasion)) errors.occasion = m.occasion;
  const n = Number(String(f.partySize).trim() === "" ? NaN : f.partySize);
  if (!Number.isInteger(n) || n < 10 || n > 120) errors.partySize = m.partySize;
  if (!f.restaurant) errors.restaurant = m.restaurant;
  if ((f.date ?? "").length > 10) errors.date = m.date;
  if (f.notes.trim().length > 500) errors.notes = m.notes;
  if (Object.keys(errors).length === 0 && !validPhone(f.phone, f.dialCode)) errors.phone = m.phone;
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true };
}

/* ---------- Gift card ---------- */

const GIFT_MSG = {
  es: {
    amount: (min: number, max: number) => `Elige un importe de la lista o uno libre entre ${min} € y ${max} €.`,
    recipientName: "Dinos cómo se llama quien lo recibe.",
    recipientEmail: "Revisa su email, parece que falta algo.",
    recipientPhone: "Ese teléfono no parece completo.",
    recipientDialCode: "El prefijo va con «+» y de uno a cuatro dígitos, como +34.",
    message: "El mensaje no puede pasar de 250 caracteres.",
    name: "Dinos cómo te llamas.",
    email: "Revisa tu email, parece que falta algo.",
    acceptsTerms: "Tienes que aceptar los términos para continuar.",
  },
  en: {
    amount: (min: number, max: number) => `Pick an amount from the list or a custom one between €${min} and €${max}.`,
    recipientName: "Tell us the name of the person receiving it.",
    recipientEmail: "Check their email, something seems to be missing.",
    recipientPhone: "That phone number looks incomplete.",
    recipientDialCode: "The country code starts with «+» and has one to four digits, like +34.",
    message: "The message cannot go over 250 characters.",
    name: "Let us know your name.",
    email: "Check your email, something seems to be missing.",
    acceptsTerms: "You need to accept the terms to continue.",
  },
};

export type GiftForm = {
  amount: number;
  recipientName: string;
  recipientEmail: string;
  recipientDialCode: string;
  recipientPhone: string;
  message: string;
  name: string;
  email: string;
  acceptsTerms: boolean;
};

export const GIFT_STEP_FIELDS: Record<string, (keyof GiftForm)[]> = {
  amount: ["amount"],
  recipient: ["recipientName", "recipientEmail", "recipientDialCode", "recipientPhone", "message"],
  details: ["name", "email", "acceptsTerms"],
};

export type GiftRules = { amounts: number[]; min: number; max: number };

export function validateGift(
  f: GiftForm,
  locale: Locale,
  rules: GiftRules,
  fields?: (keyof GiftForm)[],
): { ok: true } | { ok: false; errors: Errors } {
  const m = GIFT_MSG[locale];
  const all: Errors = {};
  const a = f.amount;
  if (!(rules.amounts.includes(a) || (Number.isFinite(a) && a >= rules.min && a <= rules.max)))
    all.amount = m.amount(rules.min, rules.max);
  if (!validName(f.recipientName)) all.recipientName = m.recipientName;
  if (!validEmail(f.recipientEmail)) all.recipientEmail = m.recipientEmail;
  if (!validDialCode(f.recipientDialCode)) all.recipientDialCode = m.recipientDialCode;
  const p = digitsOnly(f.recipientPhone);
  if (p.length < 7 || p.length > 15) all.recipientPhone = m.recipientPhone;
  if (f.message.trim().length > 250) all.message = m.message;
  if (!validName(f.name)) all.name = m.name;
  if (!validEmail(f.email)) all.email = m.email;
  if (f.acceptsTerms !== true) all.acceptsTerms = m.acceptsTerms;
  const errors: Errors = {};
  for (const k of Object.keys(all)) if (!fields || fields.includes(k as keyof GiftForm)) errors[k] = all[k];
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true };
}

/** Gift card amounts as the source prints them: "60 €", "45,50 €". */
export function eurGiftCard(n: number): string {
  return Number.isInteger(n)
    ? `${n.toLocaleString("es-ES")} €`
    : `${n.toLocaleString("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;
}

/** Random gift card code, same alphabet and shape as the source (BB-XXXX-XXXX). */
export function giftCardCode(): string {
  const abc = "BCDFGHJKLMNPQRSTVWXYZ23456789";
  const part = () => Array.from({ length: 4 }, () => abc[Math.floor(Math.random() * abc.length)]).join("");
  return `BB-${part()}-${part()}`;
}

/* ---------- Dates (restaurant time zone) ---------- */

const TZ = "Atlantic/Canary";

export function todayCanary(d = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
}

export function nowMinutesCanary(d = new Date()): number {
  const s = new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(d);
  const [h, m] = s.split(":").map(Number);
  return h * 60 + m;
}

export function addDays(iso: string, n: number): string {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** Bookable window: today + 13 days, like the source. */
export const BOOKING_DAYS = 13;

export type Slot = { time: string; free: boolean; service: "comida" | "cena" };

const toMin = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + (m || 0);
};
const toTime = (n: number) => `${String(Math.floor(n / 60)).padStart(2, "0")}:${String(n % 60).padStart(2, "0")}`;

/**
 * Online booking slots as served by the source: every 15 minutes from opening
 * until an hour before closing, lunch before 17:00 and dinner after; today only
 * from one hour from now.
 */
export function bookingSlots(date: string, hours: { opens: string; closes: string }, now = new Date()): Slot[] {
  const open = toMin(hours.opens);
  const last = toMin(hours.closes) - 60;
  const from = date === todayCanary(now) ? nowMinutesCanary(now) + 60 : 0;
  const slots: Slot[] = [];
  for (let t = open; t <= last; t += 15) {
    if (t < from) continue;
    slots.push({ time: toTime(t), free: true, service: t < 17 * 60 ? "comida" : "cena" });
  }
  return slots;
}

/** Half-hour times for the groups form ("Sin preferencia" + 13:00 … 23:00). */
export function serviceTimes(hours: { opens: string; closes: string }): string[] {
  const out: string[] = [];
  const [a] = hours.opens.split(":").map(Number);
  const [b] = hours.closes.split(":").map(Number);
  for (let h = a; h <= b; h++) {
    out.push(`${String(h).padStart(2, "0")}:00`);
    if (h < b) out.push(`${String(h).padStart(2, "0")}:30`);
  }
  return out;
}

const DAYS = { es: ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"], en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] };
const MONTHS = {
  es: ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"],
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
};

/** "sáb 28 nov" / "Sat 28 Nov". */
export function shortDate(iso: string, locale: Locale): string {
  const d = new Date(`${iso}T12:00:00Z`);
  return `${DAYS[locale][d.getUTCDay()]} ${d.getUTCDate()} ${MONTHS[locale][d.getUTCMonth()]}`;
}
