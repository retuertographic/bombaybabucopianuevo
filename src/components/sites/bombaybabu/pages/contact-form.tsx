"use client";

// Contact form: same fields, validation rules, messages and success state as the source.
// It posts to the local /api/contacto route handler (see that file).
import Image from "next/image";
import { useState } from "react";
import type { Locale } from "@/lib/routes";
import { CheckIcon } from "../icons";
import { useSiteState } from "../site-state";
import { btn, IMAGE_BG } from "../ui";
import { PhoneIcon } from "./contact-icons";
import {
  cleanDialCode,
  cleanEmail,
  cleanName,
  DEFAULT_DIAL,
  DIAL_CODES,
  formatPhone,
  OTHER,
  stripDialCode,
  validate,
  type Errors,
  type Values,
} from "./contact-validation";


/* ---- Field primitives (source classes) ---- */
const FRAME =
  "w-full rounded-field border-[1.5px] bg-arena-850 text-md text-arena-100 placeholder:text-arena-650 focus:border-arena-100 focus:outline-none";
const border = (e?: string) => (e ? "border-brasa-300" : "border-arena-600");

function Label({ htmlFor, required, optional, children }: { htmlFor: string; required?: boolean; optional?: string; children: React.ReactNode }) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 block text-base font-semibold">
      {children}
      {required && <span className="font-bold text-accent-light"> *</span>}
      {optional && <span className="font-normal text-arena-650"> ({optional})</span>}
    </label>
  );
}

function FieldError({ id, error }: { id: string; error?: string }) {
  return error ? (
    <p id={`${id}-error`} role="alert" className="mt-1.5 text-base text-brasa-300">
      {error}
    </p>
  ) : null;
}

function TextField({
  id,
  label,
  value,
  onChange,
  onBlur,
  error,
  type = "text",
  autoComplete,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  onBlur: () => void;
  error?: string;
  type?: string;
  autoComplete: string;
}) {
  return (
    <div>
      <Label htmlFor={id} required>
        {label}
      </Label>
      <input
        id={id}
        type={type}
        value={value}
        autoComplete={autoComplete}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        inputMode={type === "email" ? "email" : undefined}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`h-12 px-4 ${FRAME} ${border(error)}`}
      />
      <FieldError id={id} error={error} />
    </div>
  );
}

function PhoneField({
  locale,
  dialCode,
  phone,
  onDialCode,
  onPhone,
  error,
}: {
  locale: Locale;
  dialCode: string;
  phone: string;
  onDialCode: (v: string) => void;
  onPhone: (v: string) => void;
  error?: string;
}) {
  const es = locale === "es";
  const custom = !DIAL_CODES.includes(dialCode);
  const codeLabel = es ? "Prefijo del país" : "Country code";
  return (
    <div>
      <Label htmlFor="phone" optional={es ? "opcional" : "optional"}>
        {es ? "Teléfono" : "Phone"}
      </Label>
      <div
        className={`flex h-12 overflow-hidden rounded-field border-[1.5px] bg-arena-850 focus-within:border-arena-100 ${border(error)}`}
      >
        {custom ? (
          <input
            type="text"
            inputMode="tel"
            autoFocus
            autoComplete="off"
            placeholder="+000"
            value={dialCode}
            aria-label={codeLabel}
            onChange={(e) => onDialCode(e.target.value.replace(/[^\d+]/g, "").slice(0, 5))}
            onBlur={() => onDialCode(cleanDialCode(dialCode))}
            className="w-[5.5rem] shrink-0 border-r border-arena-800 bg-arena-850 pr-2 pl-4 text-md text-arena-100 tabular placeholder:text-arena-650 focus:outline-none"
          />
        ) : (
          <select
            value={dialCode}
            onChange={(e) => onDialCode(e.target.value === OTHER ? "" : e.target.value)}
            autoComplete="off"
            aria-label={codeLabel}
            className="border-r border-arena-800 bg-arena-850 pr-2 pl-4 text-md text-arena-100 tabular focus:outline-none"
          >
            {DIAL_CODES.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
            <option value={OTHER}>{es ? "Otro…" : "Other…"}</option>
          </select>
        )}
        <input
          id="phone"
          type="tel"
          inputMode="tel"
          autoComplete="off"
          placeholder="612 34 56 78"
          value={phone}
          onChange={(e) => onPhone(e.target.value)}
          onBlur={() => onPhone(phone ? formatPhone(stripDialCode(phone, dialCode)) : "")}
          aria-invalid={!!error}
          aria-describedby={error ? "phone-error" : undefined}
          className="min-w-0 flex-1 bg-arena-850 px-4 text-md text-arena-100 tabular placeholder:text-arena-650 focus:outline-none"
        />
      </div>
      {error ? (
        <FieldError id="phone" error={error} />
      ) : custom ? (
        <p className="mt-1.5 text-sm text-arena-500">
          {es ? "Escribe el prefijo del país, como +52. " : "Type the country code, like +52. "}
          <button
            type="button"
            onClick={() => onDialCode(DEFAULT_DIAL)}
            className="text-accent-light underline-offset-4 hover:text-ambar-500 hover:underline"
          >
            {es ? "Volver a la lista" : "Back to the list"}
          </button>
        </p>
      ) : null}
    </div>
  );
}

function SentNotice({ title, text, phone }: { title: string; text: string; phone?: string }) {
  return (
    <div className="flex flex-col items-center justify-center p-6 text-center md:p-10 ">
      <span aria-hidden="true" className="mb-6 flex h-16 w-16 items-center justify-center rounded-pill bg-[#2e5d4b] text-arena-50">
        <CheckIcon size={30} />
      </span>
      <h2 className="mb-3 text-2xl md:text-3xl">{title}</h2>
      <p className="max-w-[46ch] text-base text-arena-500">{text}</p>
      {phone && (
        <a
          href={`tel:+34${phone}`}
          className="mt-6 inline-flex h-12 items-center gap-2 rounded-button border-[1.5px] border-arena-600 px-6 text-md font-semibold hover:border-arena-500"
        >
          <PhoneIcon size={18} className="text-accent-light" />
          <span className="tabular">{`${phone.slice(0, 3)} ${phone.slice(3, 5)} ${phone.slice(5, 7)} ${phone.slice(7)}`}</span>
        </a>
      )}
    </div>
  );
}

export function ContactForm({ locale, phones }: { locale: Locale; phones: Record<string, string> }) {
  const es = locale === "es";
  const { restaurant, restaurants, setRestaurant } = useSiteState();
  const [form, setForm] = useState({ name: "", email: "", dialCode: DEFAULT_DIAL, phone: "", message: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [sending, setSending] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const values: Values = { ...form, restaurant: restaurant.slug };
  const set = (k: keyof typeof form, v: string) => setForm((f) => ({ ...f, [k]: v }));

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending) return;
    setFailure(null);
    const r = validate(values, locale);
    if (!r.ok) {
      setErrors(r.errors);
      return;
    }
    setErrors({});
    setSending(true);
    try {
      const res = await fetch("/api/contacto", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, locale }),
      });
      const body = (await res.json().catch(() => ({}))) as { fields?: Errors };
      if (!res.ok) {
        if (body.fields) setErrors(body.fields);
        throw new Error("invalid-data");
      }
      setSent(true);
    } catch {
      setFailure(
        es ? "No hemos podido enviar el mensaje. Revisa los datos o llámanos." : "We could not send the message. Check the details or call us.",
      );
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="rounded-card border border-arena-800 bg-arena-900 transition-[transform,border-color,box-shadow] duration-300 mt-10 grid overflow-hidden lg:grid-cols-2">
      <div className="relative max-lg:aspect-[16/10] lg:h-full lg:min-h-[560px]">
        <div className={`${IMAGE_BG} absolute inset-0`}>
          {restaurant.image && (
            <Image
              key={restaurant.image}
              src={restaurant.image}
              alt={es ? `Equipo de ${restaurant.name}` : `The team at ${restaurant.name}`}
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              draggable={false}
              className="object-cover"
            />
          )}
        </div>
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-2/5 scrim-card" />
        <div className="absolute inset-x-0 bottom-0 p-6 md:p-7">
          <p className="text-sm font-semibold text-arena-50">{restaurant.name}</p>
          <p className="text-2xs text-arena-300">
            {restaurant.area} · {restaurant.town}
          </p>
        </div>
      </div>
      {sent ? (
        <SentNotice
          title={es ? "Mensaje enviado" : "Message sent"}
          text={
            es
              ? "Te contestamos en cuanto lo veamos. Si es urgente, llama al restaurante."
              : "We will reply as soon as we see it. If it is urgent, call the restaurant."
          }
          phone={phones[restaurant.slug]}
        />
      ) : (
        <form onSubmit={onSubmit} noValidate className="p-6 md:p-8">
          <h2 className="mb-1.5 text-2xl md:text-3xl">{es ? "Escríbenos" : "Write to us"}</h2>
          <p className="mb-6 text-base text-arena-500">
            {es ? "Te contestamos por email en cuanto podamos." : "We will reply by email as soon as we can."}
          </p>
          <div className="grid gap-3">
            <TextField
              id="name"
              label={es ? "Nombre" : "Name"}
              autoComplete="name"
              value={form.name}
              onChange={(v) => set("name", v)}
              onBlur={() => set("name", cleanName(form.name))}
              error={errors.name}
            />
            <TextField
              id="email"
              label="Email"
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={(v) => set("email", v)}
              onBlur={() => set("email", cleanEmail(form.email))}
              error={errors.email}
            />
            <PhoneField
              locale={locale}
              dialCode={form.dialCode}
              phone={form.phone}
              onDialCode={(v) => set("dialCode", v)}
              onPhone={(v) => set("phone", v)}
              error={errors.phone ?? errors.dialCode}
            />
            <div className="min-w-0">
              <Label htmlFor="restaurant">{es ? "Sobre qué restaurante" : "Which restaurant"}</Label>
              <div className="relative">
                <select
                  id="restaurant"
                  value={restaurant.slug}
                  onChange={(e) => setRestaurant(e.target.value)}
                  aria-invalid={!!errors.restaurant}
                  aria-describedby={errors.restaurant ? "restaurant-error" : undefined}
                  className={`h-12 cursor-pointer appearance-none pr-11 pl-4 disabled:opacity-[.55] ${FRAME} ${border(errors.restaurant)}`}
                >
                  {restaurants.map((r) => (
                    <option key={r.slug} value={r.slug}>
                      {r.name}
                    </option>
                  ))}
                </select>
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-arena-500"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </div>
              <FieldError id="restaurant" error={errors.restaurant} />
            </div>
            <div>
              <Label htmlFor="message" required>
                {es ? "Tu mensaje" : "Your message"}
              </Label>
              <textarea
                id="message"
                rows={5}
                maxLength={1000}
                value={form.message}
                placeholder={es ? "Alergias, una factura, un cupón que no llegó…" : "Allergies, an invoice, a gift card that never arrived…"}
                onChange={(e) => set("message", e.target.value)}
                aria-invalid={!!errors.message}
                aria-describedby={errors.message ? "message-error" : undefined}
                className={`px-4 py-3 ${FRAME} ${border(errors.message)}`}
              />
              <FieldError id="message" error={errors.message} />
            </div>
          </div>
          <button type="submit" disabled={sending} className={`${btn.primaryLg} mt-6 w-full`}>
            {sending ? (es ? "Enviando…" : "Sending…") : es ? "Enviar mensaje" : "Send message"}
          </button>
          {failure && (
            <p role="alert" className="mt-3 text-center text-base text-brasa-300">
              {failure}
            </p>
          )}
        </form>
      )}
    </div>
  );
}
