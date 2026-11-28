"use client";

// Booking card of /reservar · /en/book: restaurant photo + tabs ("Reservar mesa" /
// "Eventos y grupos"), the two-step table booking (time → guest details) and the
// two-step groups enquiry. Mirrors the source's BookingFlow; on submit the
// details are sent to the restaurant's WhatsApp (wa.me with the message prefilled).
import { useEffect, useRef, useState } from "react";
import { href, type Locale } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { useSiteState } from "../site-state";
import { openWhatsApp, whatsappMessage, whatsappUrl } from "../whatsapp";
import { btn, FillImage, IMAGE_BG } from "../ui";
import {
  Checkbox,
  DateField,
  PhoneField,
  SelectField,
  SentNotice,
  TextareaField,
  TextField,
  TxClockIcon,
  TxPhoneIcon,
  TxPinIcon,
  TX_BTN_LG,
} from "./tx-fields";
import {
  BOOKING_DAYS,
  DEFAULT_DIAL_CODE,
  GROUP_EVENT_FIELDS,
  OCCASIONS,
  OCCASION_LABEL,
  addDays,
  cleanEmail,
  cleanName,
  formatLandline,
  serviceTimes,
  shortDate,
  telHref,
  todayCanary,
  validateGroup,
  validateGuest,
  type Errors,
  type GroupForm,
  type Guest,
  type Slot,
} from "./tx-validate";

export type BookingRestaurantInfo = { phone: string; opens: string; closes: string };

const CARD = "rounded-card border border-arena-800 bg-arena-900 transition-[transform,border-color,box-shadow] duration-300";
const DRAFT_KEY = "bb_reserva_borrador";

type Draft = { restaurant?: string; date?: string; time?: string; partySize?: number; guest?: Partial<Guest>; savedAt: number };

function readDraft(): Draft | null {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const d = JSON.parse(raw) as Draft;
    if (!d || typeof d !== "object" || typeof d.savedAt !== "number") return null;
    if (Date.now() - d.savedAt > 864e5) {
      localStorage.removeItem(DRAFT_KEY);
      return null;
    }
    return d;
  } catch {
    return null;
  }
}
function saveDraft(d: Omit<Draft, "savedAt">) {
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify({ ...d, savedAt: Date.now() }));
  } catch {
    /* storage unavailable */
  }
}
function clearDraft() {
  try {
    localStorage.removeItem(DRAFT_KEY);
  } catch {
    /* storage unavailable */
  }
}

/* ---------- Step 1: restaurant, guests, day and time ---------- */

function useSlots(restaurant: string, date: string, partySize: number) {
  const key = `${restaurant}|${date}|${partySize}`;
  const [res, setRes] = useState<{ key: string; slots: Slot[] | null; error: string | null } | null>(null);
  useEffect(() => {
    const ctrl = new AbortController();
    const qs = new URLSearchParams({ restaurant, date, partySize: String(partySize) });
    fetch(`/api/reservas/disponibilidad?${qs}`, { signal: ctrl.signal })
      .then(async (r) => {
        const body = await r.json().catch(() => ({}));
        if (!r.ok) throw { codigo: String(body.error ?? "desconocido") };
        setRes({ key, slots: body.slots as Slot[], error: null });
      })
      .catch((e: { codigo?: string }) => {
        if (!ctrl.signal.aborted) setRes({ key, slots: null, error: typeof e?.codigo === "string" ? e.codigo : "desconocido" });
      });
    return () => ctrl.abort();
  }, [key, restaurant, date, partySize]);
  const loading = res?.key !== key;
  return { loading, slots: loading ? null : res!.slots, error: loading ? null : res!.error };
}

function ScheduleStep({
  locale,
  restaurant,
  phone,
  partySize,
  date,
  time,
  today,
  onRestaurant,
  onPartySize,
  onDate,
  onTime,
  onContinue,
}: {
  locale: Locale;
  restaurant: string;
  phone: string;
  partySize: number;
  date: string;
  time: string;
  today: string;
  onRestaurant: (s: string) => void;
  onPartySize: (n: number) => void;
  onDate: (d: string) => void;
  onTime: (t: string) => void;
  onContinue: () => void;
}) {
  const { restaurants } = useSiteState();
  const es = locale === "es";
  const { loading, slots, error } = useSlots(restaurant, date, partySize);
  const lunch = slots?.filter((s) => s.service === "comida") ?? [];
  const dinner = slots?.filter((s) => s.service === "cena") ?? [];
  const none = !loading && !error && (slots?.filter((s) => s.free).length ?? 0) === 0;
  return (
    <form
      className="p-6 md:p-8"
      onSubmit={(e) => {
        e.preventDefault();
        if (time) onContinue();
      }}
    >
      <div className="grid gap-3">
        <SelectField id="restaurant" label={es ? "Restaurante" : "Restaurant"} value={restaurant} onChange={onRestaurant}>
          {restaurants.map((r) => (
            <option key={r.slug} value={r.slug}>
              {r.name}
            </option>
          ))}
        </SelectField>
        <SelectField
          id="partySize"
          label={es ? "Comensales" : "Guests"}
          value={String(partySize)}
          onChange={(v) => {
            onPartySize(Number(v));
            onTime("");
          }}
        >
          {Array.from({ length: 20 }, (_, i) => i + 1).map((n) => (
            <option key={n} value={n}>
              {n} {es ? (n === 1 ? "persona" : "personas") : n === 1 ? "guest" : "guests"}
            </option>
          ))}
        </SelectField>
        <DateField
          id="date"
          label={es ? "Día" : "Day"}
          value={date}
          min={today}
          max={addDays(today, BOOKING_DAYS)}
          onChange={(d) => {
            onDate(d);
            onTime("");
          }}
        />
        <SelectField
          id="time"
          label={es ? "Hora" : "Time"}
          value={time}
          disabled={loading || none || !!error}
          onChange={onTime}
        >
          <option value="">
            {loading
              ? es
                ? "Buscando horas…"
                : "Looking for times…"
              : none
                ? es
                  ? "Sin horas libres ese día"
                  : "No free times that day"
                : es
                  ? "Elige una hora"
                  : "Pick a time"}
          </option>
          {lunch.length > 0 && (
            <optgroup label={es ? "Comida" : "Lunch"}>
              {lunch.map((s) => (
                <option key={s.time} value={s.time}>
                  {s.time}
                </option>
              ))}
            </optgroup>
          )}
          {dinner.length > 0 && (
            <optgroup label={es ? "Cena" : "Dinner"}>
              {dinner.map((s) => (
                <option key={s.time} value={s.time}>
                  {s.time}
                </option>
              ))}
            </optgroup>
          )}
        </SelectField>
      </div>
      <button type="submit" disabled={!time} className={cn(TX_BTN_LG, "mt-5 w-full")}>
        {es ? "Continuar" : "Continue"}
      </button>
      {(none || error) && (
        <p className="mt-4 text-center text-base text-arena-500">
          {error
            ? es
              ? "No hemos podido consultar la disponibilidad. "
              : "We could not check availability. "
            : es
              ? "Prueba otro día u otra hora, o llámanos: "
              : "Try another day or time, or call us: "}
          <a href={telHref(phone)} className="inline-flex items-center gap-1.5 text-accent-light hover:text-ambar-500">
            <TxPhoneIcon size={15} />
            <span className="tabular-nums">{formatLandline(phone)}</span>
          </a>
        </p>
      )}
    </form>
  );
}

/* ---------- Step 2: guest details ---------- */

const EMPTY_GUEST: Guest = { firstName: "", lastName: "", dialCode: DEFAULT_DIAL_CODE, phone: "", email: "", notes: "" };

function GuestStep({
  locale,
  restaurantName,
  restaurantSlug,
  date,
  time,
  partySize,
  initialGuest,
  submitting,
  generalError,
  serverErrors,
  onBack,
  onSubmit,
}: {
  locale: Locale;
  restaurantName: string;
  restaurantSlug: string;
  date: string;
  time: string;
  partySize: number;
  initialGuest: Guest;
  submitting: boolean;
  generalError: string | null;
  serverErrors: Errors | null;
  onBack: () => void;
  onSubmit: (g: Guest) => void;
}) {
  const es = locale === "es";
  const [guest, setGuest] = useState<Guest>(initialGuest);
  const [errors, setErrors] = useState<Errors>({});
  const [accepted, setAccepted] = useState(false);
  const [tried, setTried] = useState(false);
  const shown = { ...errors, ...(serverErrors ?? {}) };

  useEffect(() => {
    saveDraft({ restaurant: restaurantSlug, date, time, partySize, guest });
  }, [restaurantSlug, date, time, partySize, guest]);

  const set = (k: keyof Guest, v: string) => {
    const next = { ...guest, [k]: v };
    setGuest(next);
    if (tried) {
      const r = validateGuest(next, locale);
      setErrors(r.ok ? {} : r.errors);
    }
  };
  const clean = (k: keyof Guest, fn: (s: string) => string) => () => setGuest((g) => ({ ...g, [k]: fn(g[k]) }));

  return (
    <form
      noValidate
      className="p-6 md:p-8"
      onSubmit={(e) => {
        e.preventDefault();
        setTried(true);
        const r = validateGuest(guest, locale);
        setErrors(r.ok ? {} : r.errors);
        if (r.ok && accepted)
          onSubmit({
            ...guest,
            firstName: cleanName(guest.firstName),
            lastName: cleanName(guest.lastName),
            email: cleanEmail(guest.email),
            notes: guest.notes.trim(),
          });
      }}
    >
      <div className="rounded-card border border-arena-750 bg-arena-850 p-5">
        <div className="mb-3 flex items-baseline justify-between gap-4">
          <p className="text-2xs font-bold tracking-[.18em] text-arena-650 uppercase">{es ? "Tu reserva" : "Your booking"}</p>
          <button
            type="button"
            onClick={onBack}
            className="-my-2 min-h-11 py-2 text-base font-semibold text-accent-light underline underline-offset-4 hover:text-brasa-200"
          >
            {es ? "Cambiar" : "Change"}
          </button>
        </div>
        <p className="mb-1.5 flex items-center gap-2 text-base font-semibold">
          <TxPinIcon size={16} className="shrink-0 text-accent-light" />
          {restaurantName}
        </p>
        <p className="flex flex-wrap items-center gap-x-2 text-base text-arena-500">
          <TxClockIcon size={15} className="shrink-0" />
          <span>{shortDate(date, locale)}</span>
          <span className="text-arena-700">·</span>
          <span className="font-semibold text-arena-100 tabular-nums">{time}</span>
          <span className="text-arena-700">·</span>
          <span>
            {partySize} {es ? (partySize === 1 ? "persona" : "personas") : partySize === 1 ? "guest" : "guests"}
          </span>
        </p>
      </div>
      <h2 className="mt-8 mb-5 font-display text-2xl">{es ? "Tus datos" : "Your details"}</h2>
      <div className="flex flex-col gap-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            id="firstName"
            label={es ? "Nombre" : "First name"}
            autoComplete="given-name"
            value={guest.firstName}
            onChange={(v) => set("firstName", v)}
            onBlur={clean("firstName", cleanName)}
            error={shown.firstName}
          />
          <TextField
            id="lastName"
            label={es ? "Apellidos" : "Last name"}
            autoComplete="family-name"
            value={guest.lastName}
            onChange={(v) => set("lastName", v)}
            onBlur={clean("lastName", cleanName)}
            error={shown.lastName}
          />
        </div>
        <TextField
          id="email"
          label="Email"
          type="email"
          autoComplete="email"
          value={guest.email}
          onChange={(v) => set("email", v)}
          onBlur={clean("email", cleanEmail)}
          error={shown.email}
        />
        <PhoneField
          locale={locale}
          dialCode={guest.dialCode}
          phone={guest.phone}
          onDialCode={(v) => set("dialCode", v)}
          onPhone={(v) => set("phone", v)}
          error={shown.dialCode ?? shown.phone}
        />
        <TextareaField
          id="notes"
          rows={3}
          label={es ? "Algo que debamos saber" : "Anything we should know"}
          optional={es ? "opcional" : "optional"}
          placeholder={
            es ? "Alergias, celebraciones, silla de bebé, mesa tranquila…" : "Allergies, celebrations, high chair, quiet table…"
          }
          value={guest.notes}
          onChange={(v) => set("notes", v)}
          error={shown.notes}
        />
      </div>
      <Checkbox className="mt-6 text-base text-arena-500" checked={accepted} onChange={setAccepted} error={tried && !accepted}>
        {es ? "He leído y acepto la " : "I have read and accept the "}
        <a
          href={href("privacy", locale)}
          target="_blank"
          rel="noreferrer"
          className="text-accent-light underline underline-offset-4"
        >
          {es ? "política de privacidad" : "privacy policy"}
        </a>
        .
      </Checkbox>
      {tried && !accepted && (
        <p role="alert" className="mt-2 pl-9 text-base text-brasa-300">
          {es ? "Hace falta aceptar la política de privacidad para reservar." : "You need to accept the privacy policy to book."}
        </p>
      )}
      {generalError && (
        <p role="alert" className="mt-6 rounded-card border-[1.5px] border-brasa-300/40 bg-brasa-500/10 p-4 text-base">
          {generalError}
        </p>
      )}
      <div className="mt-7">
        <button type="submit" disabled={submitting} className={cn(btn.primary, "max-sm:w-full w-full")}>
          {submitting ? (es ? "Abriendo WhatsApp…" : "Opening WhatsApp…") : es ? "Reservar por WhatsApp" : "Book via WhatsApp"}
        </button>
      </div>
    </form>
  );
}

/* ---------- Events and groups ---------- */

const EMPTY_GROUP: Omit<GroupForm, "restaurant"> = {
  email: "",
  firstName: "",
  lastName: "",
  dialCode: DEFAULT_DIAL_CODE,
  phone: "",
  occasion: "cumpleanos",
  partySize: "10",
  date: "",
  time: "",
  flexible: false,
  notes: "",
};

function GroupsForm({
  locale,
  restaurant,
  info,
  today,
}: {
  locale: Locale;
  restaurant: string;
  info: Record<string, BookingRestaurantInfo>;
  today: string;
}) {
  const es = locale === "es";
  const { restaurants, setRestaurant } = useSiteState();
  const [state, setState] = useState(EMPTY_GROUP);
  const form: GroupForm = { ...state, restaurant };
  const [errors, setErrors] = useState<Errors>({});
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [waUrl, setWaUrl] = useState("");
  const [step, setStep] = useState<"evento" | "datos">("evento");
  const set = <K extends keyof GroupForm>(k: K, v: GroupForm[K]) => setState((s) => ({ ...s, [k]: v }));
  const current = restaurants.find((r) => r.slug === restaurant);
  const hours = info[restaurant] ?? { opens: "13:00", closes: "23:30", phone: "" };

  // Validates, then opens WhatsApp with the enquiry for the restaurant's mobile
  // (synchronous, so the browser treats it as a user action and doesn't block it).
  const submit = () => {
    if (sending) return;
    setSendError(null);
    const r = validateGroup(form, locale);
    if (!r.ok) return setErrors(r.errors);
    setErrors({});
    if (!current?.whatsapp) {
      setSendError(es ? "Este restaurante no tiene WhatsApp. Llámanos, por favor." : "This restaurant has no WhatsApp. Please call us.");
      return;
    }
    setSending(true);
    const text = whatsappMessage(
      es ? `Hola, quiero hacer una consulta de grupo/evento en ${current.name}:` : `Hello, I'd like to enquire about a group/event at ${current.name}:`,
      [
        [es ? "Ocasión" : "Occasion", OCCASION_LABEL[form.occasion]?.[locale] ?? form.occasion],
        [es ? "Personas" : "People", form.partySize],
        [es ? "Día" : "Day", form.date ? shortDate(form.date, locale) : ""],
        [es ? "Hora" : "Time", form.time || (es ? "Sin preferencia" : "No preference")],
        [es ? "Fecha flexible" : "Flexible date", form.flexible ? (es ? "Sí" : "Yes") : (es ? "No" : "No")],
        [es ? "Notas" : "Notes", form.notes],
        [es ? "Nombre" : "Name", `${form.firstName} ${form.lastName}`.trim()],
        ["Email", form.email],
        [es ? "Teléfono" : "Phone", form.phone ? `${form.dialCode} ${form.phone}` : ""],
      ],
    );
    const url = whatsappUrl(current.whatsapp, text);
    openWhatsApp(url);
    setWaUrl(url);
    setSent(true);
    setSending(false);
  };

  if (sent)
    return (
      <SentNotice
        title={es ? "Consulta lista en WhatsApp" : "Enquiry ready in WhatsApp"}
        text={
          es
            ? `Hemos abierto WhatsApp con tu consulta: pulsa Enviar para que nos llegue. Te llamamos para cerrar sala, hora y menú. Si tienes prisa, marca directamente, de ${hours.opens} a ${hours.closes}.`
            : `We opened WhatsApp with your enquiry: press Send so it reaches us. We will call you to sort out the room, time and menu. If you are in a hurry, just call us, from ${hours.opens} to ${hours.closes}.`
        }
        whatsapp={{ url: waUrl, label: es ? "Abrir WhatsApp" : "Open WhatsApp" }}
        phone={hours.phone}
      />
    );

  if (step === "evento")
    return (
      <form
        noValidate
        className="p-6 md:p-8"
        onSubmit={(e) => {
          e.preventDefault();
          const r = validateGroup(form, locale);
          if (!r.ok) {
            const ev: Errors = {};
            for (const k of GROUP_EVENT_FIELDS) if (r.errors[k]) ev[k] = r.errors[k];
            if (Object.keys(ev).length) return setErrors(ev);
          }
          setErrors({});
          setStep("datos");
        }}
      >
        <div className="grid gap-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <SelectField
              id="occasion"
              label={es ? "Ocasión" : "Occasion"}
              value={form.occasion}
              onChange={(v) => set("occasion", v)}
              error={errors.occasion}
            >
              {OCCASIONS.map((o) => (
                <option key={o} value={o}>
                  {OCCASION_LABEL[o][locale]}
                </option>
              ))}
            </SelectField>
            <TextField
              id="partySize"
              label={es ? "Cuántos sois" : "How many"}
              type="number"
              required
              value={form.partySize}
              onChange={(v) => set("partySize", v)}
              error={errors.partySize}
            />
          </div>
          <SelectField
            id="restaurant"
            label={es ? "Restaurante" : "Restaurant"}
            value={restaurant}
            onChange={setRestaurant}
            error={errors.restaurant}
          >
            {restaurants.map((r) => (
              <option key={r.slug} value={r.slug}>
                {r.name}
              </option>
            ))}
          </SelectField>
          <div className="grid gap-3 sm:grid-cols-2">
            <DateField
              id="date"
              label={es ? "Día" : "Day"}
              value={form.date}
              min={today}
              max={addDays(today, 365)}
              onChange={(v) => set("date", v)}
              error={errors.date}
            />
            <SelectField id="time" label={es ? "Hora" : "Time"} value={form.time} onChange={(v) => set("time", v)}>
              <option value="">{es ? "Sin preferencia" : "No preference"}</option>
              {serviceTimes(hours).map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </SelectField>
          </div>
          <Checkbox className="mt-1 text-base text-arena-500" checked={form.flexible} onChange={(v) => set("flexible", v)}>
            {es ? "Tengo flexibilidad con la fecha" : "I am flexible with the date"}
          </Checkbox>
          <TextareaField
            id="notes"
            label={es ? "Algo que debamos saber" : "Anything we should know"}
            rows={3}
            value={form.notes}
            onChange={(v) => set("notes", v)}
            placeholder={es ? "Alergias, menú cerrado, sala aparte, tarta…" : "Allergies, set menu, private room, cake…"}
          />
        </div>
        <button type="submit" className={cn(TX_BTN_LG, "mt-7 w-full")}>
          {es ? "Continuar" : "Continue"}
        </button>
      </form>
    );

  return (
    <form
      noValidate
      className="p-6 md:p-8"
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-card border border-arena-800 bg-arena-950/40 px-4 py-3">
        <p className="min-w-0 text-base text-arena-500">
          <span className="text-arena-100">{OCCASION_LABEL[form.occasion]?.[locale] ?? form.occasion}</span>
          {" · "}
          {form.partySize} {es ? "personas" : "people"}
          {current && ` · ${current.area}`}
          {form.date ? ` · ${form.date}` : ""}
        </p>
        <button
          type="button"
          onClick={() => setStep("evento")}
          className="shrink-0 text-base font-semibold text-accent-light hover:text-ambar-500"
        >
          {es ? "Cambiar" : "Change"}
        </button>
      </div>
      <div className="grid gap-3">
        <TextField
          id="email"
          label="Email"
          type="email"
          required
          autoComplete="email"
          value={form.email}
          onChange={(v) => set("email", v)}
          onBlur={() => set("email", cleanEmail(form.email))}
          error={errors.email}
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField
            id="firstName"
            label={es ? "Nombre" : "First name"}
            required
            autoComplete="given-name"
            value={form.firstName}
            onChange={(v) => set("firstName", v)}
            onBlur={() => set("firstName", cleanName(form.firstName))}
            error={errors.firstName}
          />
          <TextField
            id="lastName"
            label={es ? "Apellidos" : "Last name"}
            required
            autoComplete="family-name"
            value={form.lastName}
            onChange={(v) => set("lastName", v)}
            onBlur={() => set("lastName", cleanName(form.lastName))}
            error={errors.lastName}
          />
        </div>
        <PhoneField
          id="phone"
          locale={locale}
          required
          dialCode={form.dialCode}
          phone={form.phone}
          error={errors.phone ?? errors.dialCode}
          onDialCode={(v) => set("dialCode", v)}
          onPhone={(v) => set("phone", v)}
        />
      </div>
      <button type="submit" disabled={sending} className={cn(TX_BTN_LG, "mt-7 w-full")}>
        {sending ? (es ? "Abriendo WhatsApp…" : "Opening WhatsApp…") : es ? "Enviar por WhatsApp" : "Send via WhatsApp"}
      </button>
      {sendError && (
        <p role="alert" className="mt-3 text-center text-base text-brasa-300">
          {sendError}
        </p>
      )}
    </form>
  );
}

/* ---------- Tabs + whole card ---------- */

function Tabs({ locale, tab, onTab }: { locale: Locale; tab: "mesa" | "grupos"; onTab: (t: "mesa" | "grupos") => void }) {
  const es = locale === "es";
  const tabs: ["mesa" | "grupos", string][] = [
    ["mesa", es ? "Reservar mesa" : "Book a table"],
    ["grupos", es ? "Eventos y grupos" : "Events and groups"],
  ];
  return (
    <div role="tablist" aria-label={es ? "Tipo de reserva" : "Booking type"} className="grid grid-cols-2">
      {tabs.map(([id, label]) => {
        const on = tab === id;
        return (
          <button
            key={id}
            role="tab"
            type="button"
            aria-selected={on}
            onClick={() => onTab(id)}
            className={`border-b-[1.5px] px-4 py-4 text-base font-semibold transition-colors ${on ? "border-accent text-arena-100" : "border-arena-800 bg-arena-950/40 text-arena-500 hover:text-arena-100"}`}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}

export function BookingFlow({
  locale,
  title,
  intro,
  info,
  today: serverToday,
}: {
  locale: Locale;
  title: string;
  intro: string;
  info: Record<string, BookingRestaurantInfo>;
  today: string;
}) {
  const es = locale === "es";
  const { restaurant, setRestaurant } = useSiteState();
  const [today, setToday] = useState(serverToday);
  const [tab, setTab] = useState<"mesa" | "grupos">("mesa");
  const [step, setStep] = useState<"horario" | "datos">("horario");
  const [partySize, setPartySize] = useState(2);
  const [date, setDate] = useState(serverToday);
  const [time, setTime] = useState("");
  const [guest, setGuest] = useState<Guest>(EMPTY_GUEST);
  const [submitting, setSubmitting] = useState(false);
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [bookedUrl, setBookedUrl] = useState<string | null>(null);
  const [serverErrors, setServerErrors] = useState<Errors | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const lastSlug = useRef<string | null>(null);
  const restored = useRef(false);

  // Client-only state: real "today" in Canary time, ?tab=grupos, saved draft.
  useEffect(() => {
    const now = todayCanary();
    const draft = readDraft();
    const wantsGroups = new URLSearchParams(window.location.search).get("tab") === "grupos";
    queueMicrotask(() => {
      if (now !== serverToday) {
        setToday(now);
        setDate(now);
      }
      if (wantsGroups) setTab("grupos");
      if (draft) {
        if (draft.date && draft.date >= now && draft.date <= addDays(now, BOOKING_DAYS)) setDate(draft.date);
        if (draft.time) setTime(draft.time);
        if (draft.partySize) setPartySize(draft.partySize);
        if (draft.guest) setGuest({ ...EMPTY_GUEST, ...draft.guest });
      }
      restored.current = true;
    });
  }, [serverToday]);

  // Changing restaurant after the first render sends the visitor back to the time step.
  useEffect(() => {
    if (lastSlug.current !== null && lastSlug.current !== restaurant.slug && restored.current) {
      queueMicrotask(() => {
        setStep("horario");
        setTime("");
      });
    }
    lastSlug.current = restaurant.slug;
  }, [restaurant.slug]);

  useEffect(() => {
    if (step !== "horario") headingRef.current?.focus();
  }, [step]);

  // Validated guest details → WhatsApp message to the restaurant's mobile.
  // Synchronous so the browser treats opening WhatsApp as a user action.
  function confirm(g: Guest) {
    setGeneralError(null);
    setServerErrors(null);
    setGuest(g);
    if (!restaurant.whatsapp) {
      setGeneralError(es ? "Este restaurante no tiene WhatsApp. Llámanos, por favor." : "This restaurant has no WhatsApp. Please call us.");
      return;
    }
    setSubmitting(true);
    const text = whatsappMessage(
      es ? `Hola, quiero reservar mesa en ${restaurant.name}:` : `Hello, I'd like to book a table at ${restaurant.name}:`,
      [
        [es ? "Día" : "Day", shortDate(date, locale)],
        [es ? "Hora" : "Time", time],
        [es ? "Personas" : "People", partySize],
        [es ? "Nombre" : "Name", `${g.firstName} ${g.lastName}`.trim()],
        [es ? "Teléfono" : "Phone", g.phone ? `${g.dialCode} ${g.phone}` : ""],
        ["Email", g.email],
        [es ? "Notas" : "Notes", g.notes],
      ],
    );
    const url = whatsappUrl(restaurant.whatsapp, text);
    openWhatsApp(url);
    clearDraft();
    setBookedUrl(url);
    setSubmitting(false);
  }

  const info0 = info[restaurant.slug] ?? { phone: "", opens: "13:00", closes: "23:30" };

  return (
    <section className="py-6 md:py-28">
      <div className="container-bb">
        <div className="mx-auto mb-6 max-w-260 md:mb-8">
          <h1
            ref={headingRef}
            tabIndex={-1}
            className="mb-4 text-2xl leading-[1.1] outline-none md:text-[52px] md:leading-[1.06]"
          >
            {title}
          </h1>
          <p className="text-base text-arena-500 md:text-lg">{intro}</p>
        </div>
        <div className={cn(CARD, "mx-auto grid max-w-260 overflow-hidden lg:grid-cols-2")}>
          <div className="relative max-lg:aspect-16/10 lg:h-full lg:min-h-140">
            <div className={cn(IMAGE_BG, "absolute inset-0")}>
              {restaurant.image && (
                <FillImage src={restaurant.image} alt={restaurant.name} sizes="(min-width: 1024px) 50vw, 100vw" priority />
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
          <div className="flex flex-col">
            <Tabs locale={locale} tab={tab} onTab={setTab} />
            {tab === "mesa" && bookedUrl ? (
              <SentNotice
                title={es ? "Reserva lista en WhatsApp" : "Booking ready in WhatsApp"}
                text={
                  es
                    ? `Hemos abierto WhatsApp con tu reserva para ${restaurant.name} (${shortDate(date, locale)}, ${time}, ${partySize} ${partySize === 1 ? "persona" : "personas"}). Pulsa Enviar para que nos llegue; el restaurante te confirmará la mesa por WhatsApp.`
                    : `We opened WhatsApp with your booking for ${restaurant.name} (${shortDate(date, locale)}, ${time}, ${partySize} ${partySize === 1 ? "person" : "people"}). Press Send so it reaches us; the restaurant will confirm your table on WhatsApp.`
                }
                whatsapp={{ url: bookedUrl, label: es ? "Abrir WhatsApp" : "Open WhatsApp" }}
                phone={info0.phone}
              />
            ) : tab === "mesa" ? (
              step === "horario" ? (
                <ScheduleStep
                  locale={locale}
                  restaurant={restaurant.slug}
                  phone={info0.phone}
                  partySize={partySize}
                  date={date}
                  time={time}
                  today={today}
                  onRestaurant={setRestaurant}
                  onPartySize={setPartySize}
                  onDate={setDate}
                  onTime={setTime}
                  onContinue={() => {
                    const d = readDraft();
                    if (d?.guest) setGuest({ ...EMPTY_GUEST, ...d.guest });
                    setStep("datos");
                  }}
                />
              ) : (
                <GuestStep
                  locale={locale}
                  restaurantName={restaurant.name}
                  restaurantSlug={restaurant.slug}
                  date={date}
                  time={time}
                  partySize={partySize}
                  initialGuest={guest}
                  submitting={submitting}
                  generalError={generalError}
                  serverErrors={serverErrors}
                  onBack={() => setStep("horario")}
                  onSubmit={confirm}
                />
              )
            ) : (
              <GroupsForm locale={locale} restaurant={restaurant.slug} info={info} today={today} />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
