"use client";

// Gift card purchase of /cupon · /en/gift-card: 4 steps (amount → recipient →
// buyer → summary) next to a live preview of the card. Mirrors the source's
// GiftCardPurchase, including the saved draft (bb_cupon_borrador).
// The source then redirects to the Redsys payment gateway; here the order is
// sent via WhatsApp (wa.me, message prefilled) to GIFT_CARD_WHATSAPP and the
// team arranges payment there.
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { href, type Locale } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { LOGO } from "../constants";
import { IMAGE_BG, SiteLink } from "../ui";
import { QrCode } from "./gift-card-qr";
import { Checkbox, PhoneField, TextareaField, TextField, TxCheckIcon, TX_BTN_GHOST_LG, TX_BTN_LG, WhatsAppIcon } from "./tx-fields";
import { GIFT_CARD_WHATSAPP, openWhatsApp, whatsappMessage, whatsappUrl } from "../whatsapp";
import {
  DEFAULT_DIAL_CODE,
  GIFT_STEP_FIELDS,
  cleanEmail,
  cleanName,
  eurGiftCard,
  formatPhone,
  giftCardCode,
  validateGift,
  type Errors,
  type GiftForm,
  type GiftRules,
} from "./tx-validate";

const CARD = "rounded-card border border-arena-800 bg-arena-900 transition-[transform,border-color,box-shadow] duration-300";
const DRAFT_KEY = "bb_cupon_borrador";
const STEPS = ["amount", "recipient", "details", "summary"] as const;
type Step = (typeof STEPS)[number];

/** Labels of the three preset amounts, in the source's order. */
const PRESET_LABELS = [
  { es: "Una comida", en: "A meal" },
  { es: "Cena para dos", en: "Dinner for two", popular: true },
  { es: "Mesa para cuatro", en: "Table for four" },
];

type State = Omit<GiftForm, "amount"> & { amount: number | "libre"; customAmount: string };

const INITIAL: State = {
  amount: 60,
  customAmount: "",
  recipientName: "",
  recipientEmail: "",
  recipientDialCode: DEFAULT_DIAL_CODE,
  recipientPhone: "",
  message: "",
  name: "",
  email: "",
  acceptsTerms: false,
};

function readDraft(): Partial<State> | null {
  try {
    const d = JSON.parse(localStorage.getItem(DRAFT_KEY) ?? "null");
    if (!d || typeof d !== "object") return null;
    const out: Partial<State> = {};
    if (d.amount === "libre" || typeof d.amount === "number") out.amount = d.amount;
    for (const k of [
      "customAmount",
      "recipientName",
      "recipientEmail",
      "recipientDialCode",
      "recipientPhone",
      "message",
      "name",
      "email",
    ] as const)
      if (typeof d[k] === "string") out[k] = d[k];
    if (typeof d.acceptsTerms === "boolean") out.acceptsTerms = d.acceptsTerms;
    return out;
  } catch {
    return null;
  }
}

const amountOf = (s: State) => (s.amount === "libre" ? Number(s.customAmount.replace(",", ".")) || 0 : s.amount);

/* ---------- Card preview ---------- */

export function GiftCardPreview({
  locale,
  value,
  code,
  valid = true,
  background,
}: {
  locale: Locale;
  value: number;
  code: string;
  valid?: boolean;
  background: string | null;
}) {
  const es = locale === "es";
  return (
    <div className={cn(CARD, "overflow-hidden")}>
      <div className="relative flex aspect-video flex-col justify-between bg-[#0e1a1c] p-4 md:aspect-auto md:p-7">
        <div className={cn(IMAGE_BG, "absolute inset-0")}>
          {background && (
            <Image
              src={background}
              alt=""
              fill
              priority
              sizes="(min-width: 1024px) 420px, 100vw"
              className="object-cover"
              style={{ objectPosition: "left center" }}
            />
          )}
        </div>
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-[85%] bg-[linear-gradient(0deg,rgba(14,26,28,.92)_0%,rgba(14,26,28,.6)_40%,rgba(14,26,28,0)_100%)]"
        />
        <div className="relative flex items-end justify-between gap-5">
          <div className="flex w-[74px] shrink-0 flex-col items-stretch gap-1.5 md:w-auto md:gap-2">
            <div className="rounded-tag bg-arena-0 p-1 md:p-1.5">
              <QrCode
                value={`https://bombaybabu.com${href("giftCard", locale)}/canjear?c=${code}`}
                title={es ? "Código QR del cupón" : "Gift card QR code"}
              />
            </div>
            <p
              className="text-center text-[10px] font-semibold tracking-normal whitespace-nowrap text-arena-100 tabular-nums md:pb-4 md:text-xs md:tracking-[.08em]"
              aria-label={es ? "Código del cupón" : "Gift card code"}
            >
              {code}
            </p>
          </div>
          <div className="flex min-w-0 flex-col items-end text-right">
            <Image
              src={LOGO.src}
              width={LOGO.width}
              height={LOGO.height}
              alt="Bombay Babu · indian tandoori restaurants"
              sizes="160px"
              priority
              draggable={false}
              className="pointer-events-none mb-2 h-12 w-auto select-none md:mb-4 md:h-24"
            />
            <p className="font-display text-3xl leading-none tabular-nums md:pb-4 md:text-6xl">
              {valid ? eurGiftCard(value) : ",  €"}
            </p>
          </div>
        </div>
        <p className="relative -mx-4 mt-3 border-t border-arena-100/20 px-4 pt-2.5 text-center text-2xs text-arena-100/70 md:-mx-7 md:mt-5 md:px-7 md:pt-4 md:text-sm">
          {es ? "Cupón regalo válido en los ocho restaurantes de Bombay Babu" : "Gift card valid at all eight Bombay Babu restaurants"}
        </p>
      </div>
    </div>
  );
}

/* ---------- Stepper ---------- */

function StepDot({ current, children }: { current: boolean; children: React.ReactNode }) {
  return (
    <span
      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-pill text-sm font-bold tabular-nums ${current ? "bg-accent text-accent-fg" : "bg-arena-850 text-arena-500"}`}
    >
      {children}
    </span>
  );
}

function Stepper({ step, names, onGoTo }: { step: Step; names: string[]; onGoTo: (s: Step) => void }) {
  const at = STEPS.indexOf(step);
  return (
    <ol className="flex border-b border-arena-800">
      {names.map((name, i) => {
        const current = i === at;
        return (
          <li
            key={name}
            aria-current={current ? "step" : undefined}
            className={`relative flex flex-col items-center gap-1.5 border-b-2 px-3 pt-5 pb-3 text-center text-sm md:text-base ${current ? "flex-1 border-accent text-arena-100" : "border-transparent text-arena-650 max-sm:hidden sm:flex-1"}`}
          >
            {i > 0 && (
              <span
                aria-hidden="true"
                className={`absolute top-8 right-[calc(50%+18px)] left-0 h-px max-sm:hidden ${i <= at ? "bg-accent" : "bg-arena-800"}`}
              />
            )}
            {i < names.length - 1 && (
              <span
                aria-hidden="true"
                className={`absolute top-8 right-0 left-[calc(50%+18px)] h-px max-sm:hidden ${i < at ? "bg-accent" : "bg-arena-800"}`}
              />
            )}
            {i < at ? (
              <button
                type="button"
                onClick={() => onGoTo(STEPS[i])}
                aria-label={name}
                className="flex min-w-0 flex-col items-center gap-1.5 hover:text-arena-100"
              >
                <StepDot current={false}>
                  <TxCheckIcon size={12} />
                </StepDot>
                <span className="truncate">{name}</span>
              </button>
            ) : (
              <>
                <StepDot current={current}>{i + 1}</StepDot>
                <span className="truncate">
                  {name}
                  <span className="sm:hidden">
                    {" "}
                    · {i + 1}/{names.length}
                  </span>
                </span>
              </>
            )}
          </li>
        );
      })}
    </ol>
  );
}

function BackButton({ es, onClick }: { es: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(TX_BTN_GHOST_LG, "mt-3 w-full md:hidden")}
    >
      {es ? "Volver" : "Back"}
    </button>
  );
}

function SummaryRow({
  label,
  onEdit,
  es,
  children,
}: {
  label: string;
  onEdit: () => void;
  es: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="grid grid-cols-[6rem_1fr_auto] gap-4 py-3.5 text-base md:grid-cols-[8rem_1fr_auto]">
      <dt className="text-arena-650">{label}</dt>
      <dd className="min-w-0 break-words">{children}</dd>
      <dd>
        <button
          type="button"
          onClick={onEdit}
          className="text-base text-accent-light underline-offset-4 hover:text-ambar-500 hover:underline"
        >
          {es ? "Editar" : "Edit"}
        </button>
      </dd>
    </div>
  );
}

/* ---------- Whole purchase ---------- */

export function GiftCardPurchase({
  locale,
  title,
  intro,
  rules,
  background,
}: {
  locale: Locale;
  title: string;
  intro: string;
  rules: GiftRules;
  background: string | null;
}) {
  const es = locale === "es";
  const [step, setStep] = useState<Step>("amount");
  const [form, setForm] = useState<State>({ ...INITIAL, amount: rules.amounts[1] ?? INITIAL.amount });
  const [loaded, setLoaded] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [waUrl, setWaUrl] = useState("");
  const [code, setCode] = useState("BB-····-····");
  const headingRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const draft = readDraft();
    const c = giftCardCode();
    queueMicrotask(() => {
      if (draft) setForm((f) => ({ ...f, ...draft }));
      setCode(c);
      setLoaded(true);
    });
  }, []);
  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(form));
    } catch {
      /* storage unavailable */
    }
  }, [loaded, form]);
  useEffect(() => {
    if (step !== "amount") headingRef.current?.focus();
  }, [step]);

  const set = <K extends keyof State>(k: K, v: State[K]) => setForm((f) => ({ ...f, [k]: v }));
  const value = amountOf(form);
  const isValid = form.amount !== "libre" || (value >= rules.min && value <= rules.max);
  const payload = (): GiftForm => ({ ...form, amount: value });
  const goTo = (s: Step) => {
    setErrors({});
    setNotice(null);
    setStep(s);
  };
  const goNext = (s: Exclude<Step, "summary">) => {
    const r = validateGift(payload(), locale, rules, GIFT_STEP_FIELDS[s]);
    if (!r.ok) return setErrors(r.errors);
    if (s === "recipient")
      setForm((f) => ({
        ...f,
        recipientName: cleanName(f.recipientName),
        recipientEmail: cleanEmail(f.recipientEmail),
        recipientPhone: formatPhone(f.recipientPhone),
      }));
    if (s === "details") setForm((f) => ({ ...f, name: cleanName(f.name), email: cleanEmail(f.email) }));
    goTo(STEPS[STEPS.indexOf(s) + 1]);
  };
  // Sends the order to the gift-card WhatsApp number (wa.me, message prefilled).
  // Synchronous so the browser treats opening WhatsApp as a user action.
  const pay = () => {
    if (submitting) return;
    setSubmitError(null);
    setNotice(null);
    const p = payload();
    const r = validateGift(p, locale, rules);
    if (!r.ok) return setErrors(r.errors);
    setSubmitting(true);
    const text = whatsappMessage(es ? "Hola, quiero comprar un cupón regalo de Bombay Babu:" : "Hello, I'd like to buy a Bombay Babu gift card:", [
      [es ? "Código" : "Code", code],
      [es ? "Importe" : "Amount", eurGiftCard(p.amount)],
      [es ? "Para" : "To", p.recipientName],
      [es ? "Email del destinatario" : "Recipient email", p.recipientEmail],
      [es ? "WhatsApp del destinatario" : "Recipient WhatsApp", p.recipientPhone ? `${p.recipientDialCode} ${formatPhone(p.recipientPhone)}` : ""],
      [es ? "Mensaje" : "Message", p.message],
      [es ? "De" : "From", p.name],
      [es ? "Mi email" : "My email", p.email],
    ]);
    const url = whatsappUrl(GIFT_CARD_WHATSAPP, text);
    openWhatsApp(url);
    setWaUrl(url);
    setNotice(
      es
        ? `Hemos abierto WhatsApp con tu pedido ${code}: pulsa Enviar para que nos llegue. Te responderemos por WhatsApp con el pago y, una vez pagado, enviamos el cupón.`
        : `We opened WhatsApp with your order ${code}: press Send so it reaches us. We will reply on WhatsApp with how to pay and, once paid, send the gift card.`,
    );
    setSubmitting(false);
  };

  const names = es ? ["Importe", "Para quién", "Tus datos", "Resumen"] : ["Amount", "For whom", "Your details", "Summary"];

  return (
    <section className="py-6 md:py-28">
      <div className="container-bb">
        <h1 className="mb-4 text-2xl leading-[1.1] md:text-[52px] md:leading-[1.06]">{title}</h1>
        <p className="text-base text-arena-500 md:text-lg">{intro}</p>
        <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_1fr] lg:items-start">
          <div className={cn(CARD, "overflow-hidden max-lg:order-2")}>
            <Stepper step={step} names={names} onGoTo={goTo} />
            <div className="p-6 md:p-9">
              {step === "amount" && (
                <form
                  noValidate
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (isValid) goNext("amount");
                  }}
                >
                  <fieldset className="mb-8">
                    <legend className="mb-5 font-display text-xl">{es ? "Elige el importe" : "Choose the amount"}</legend>
                    <div className="mt-2.5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                      {rules.amounts.map((n, i) => {
                        const meta = PRESET_LABELS[i];
                        const popular = !!meta?.popular;
                        return (
                          <label key={n} className="relative block">
                            <input
                              type="radio"
                              name="importe"
                              value={n}
                              checked={form.amount === n}
                              onChange={() => set("amount", n)}
                              className="peer sr-only"
                            />
                            <span
                              aria-label={`${eurGiftCard(n)} · ${meta ? meta[locale] : ""}${popular ? (es ? " · el más regalado" : " · most gifted") : ""}`}
                              className={`flex h-14 w-full cursor-pointer items-center justify-center rounded-button border-[1.5px] px-3 text-base font-bold tabular-nums peer-checked:border-accent-light peer-checked:bg-accent/15 peer-checked:text-accent-light peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ambar-500 ${popular ? "border-arena-500" : "border-arena-600"}`}
                            >
                              {eurGiftCard(n)}
                            </span>
                            {popular && (
                              <span
                                aria-hidden="true"
                                className="pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2 rounded-pill bg-accent-light px-2 py-0.5 text-[10px] font-bold tracking-[.08em] whitespace-nowrap text-arena-950 uppercase"
                              >
                                Popular
                              </span>
                            )}
                          </label>
                        );
                      })}
                      {form.amount === "libre" ? (
                        <div className="flex h-14 w-full items-center rounded-button border-[1.5px] border-accent-light bg-accent/15 px-3 text-base font-bold text-accent-light focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ambar-500">
                          <input
                            id="libre"
                            type="text"
                            inputMode="decimal"
                            value={form.customAmount}
                            autoFocus
                            required
                            autoComplete="off"
                            aria-label={es ? "Otro importe en euros" : "Another amount in euros"}
                            onChange={(e) => set("customAmount", e.target.value.replace(/[^\d,.]/g, ""))}
                            placeholder={es ? "Importe" : "Amount"}
                            className="min-w-0 flex-1 bg-transparent text-right text-base font-bold text-accent-light tabular-nums outline-none placeholder:font-normal placeholder:text-accent-light/50"
                          />
                          <span className="ml-1.5">€</span>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => set("amount", "libre")}
                          className="flex h-14 w-full cursor-pointer items-center justify-center rounded-button border-[1.5px] border-arena-600 px-2 text-base font-bold whitespace-nowrap hover:border-arena-500"
                        >
                          {es ? "Otro importe" : "Another amount"}
                        </button>
                      )}
                    </div>
                  </fieldset>
                  <button type="submit" disabled={!isValid} className={cn(TX_BTN_LG, "w-full")}>
                    {es ? "Continuar" : "Continue"}
                  </button>
                  {form.amount === "libre" && isValid && value > 150 && (
                    <p className="mt-3.5 text-center text-sm text-arena-500" role="status">
                      {es
                        ? "Un cupón se canjea de una sola vez. Para importes altos te recomendamos comprar varios más pequeños."
                        : "A gift card is redeemed in one go. For large amounts we recommend buying several smaller ones."}
                    </p>
                  )}
                  {form.amount === "libre" && !isValid && (
                    <p className="mt-3.5 text-center text-sm text-arena-500" role="status">
                      {form.customAmount === ""
                        ? es
                          ? `Escribe un importe de ${rules.min} € a ${rules.max} € para continuar.`
                          : `Enter an amount from €${rules.min} to €${rules.max} to continue.`
                        : value < rules.min
                          ? es
                            ? `El importe mínimo son ${rules.min} €.`
                            : `The minimum amount is €${rules.min}.`
                          : es
                            ? `El máximo son ${rules.max} €.`
                            : `The maximum is €${rules.max}.`}
                    </p>
                  )}
                </form>
              )}

              {step === "recipient" && (
                <form
                  noValidate
                  onSubmit={(e) => {
                    e.preventDefault();
                    goNext("recipient");
                  }}
                >
                  <fieldset className="mb-8">
                    <legend
                      ref={headingRef as React.RefObject<HTMLLegendElement>}
                      tabIndex={-1}
                      className="mb-5 font-display text-xl outline-none"
                    >
                      {es ? "Para quién es" : "Who is it for"}
                    </legend>
                    <div className="grid gap-5">
                      <TextField
                        id="dst"
                        label={es ? "Nombre de quien lo recibe" : "Recipient name"}
                        required
                        placeholder="Ana García"
                        value={form.recipientName}
                        onChange={(v) => set("recipientName", v)}
                        onBlur={() => set("recipientName", cleanName(form.recipientName))}
                        autoComplete="section-destinatario name"
                        error={errors.recipientName}
                      />
                      <TextField
                        id="dmail"
                        label={es ? "Su email" : "Their email"}
                        required
                        type="email"
                        placeholder="ana@ejemplo.com"
                        value={form.recipientEmail}
                        onChange={(v) => set("recipientEmail", v)}
                        onBlur={() => set("recipientEmail", cleanEmail(form.recipientEmail))}
                        autoComplete="section-destinatario email"
                        error={errors.recipientEmail}
                      />
                      <PhoneField
                        id="dtel"
                        locale={locale}
                        label={es ? "Su teléfono (WhatsApp)" : "Their phone (WhatsApp)"}
                        required
                        autoCompleteSection="section-destinatario"
                        dialCode={form.recipientDialCode}
                        phone={form.recipientPhone}
                        onDialCode={(v) => set("recipientDialCode", v)}
                        onPhone={(v) => set("recipientPhone", v)}
                        error={errors.recipientDialCode ?? errors.recipientPhone}
                      />
                      <TextareaField
                        id="msg"
                        label={es ? "Mensaje" : "Message"}
                        optional={es ? "opcional" : "optional"}
                        rows={3}
                        maxLength={250}
                        counter
                        value={form.message}
                        onChange={(v) => set("message", v)}
                        placeholder={es ? "Felicidades. Nos vemos allí." : "Congratulations. See you there."}
                        error={errors.message}
                      />
                    </div>
                  </fieldset>
                  <button type="submit" className={cn(TX_BTN_LG, "w-full")}>
                    {es ? "Continuar" : "Continue"}
                  </button>
                  <BackButton es={es} onClick={() => goTo("amount")} />
                </form>
              )}

              {step === "details" && (
                <form
                  noValidate
                  onSubmit={(e) => {
                    e.preventDefault();
                    goNext("details");
                  }}
                >
                  <h2
                    ref={headingRef as React.RefObject<HTMLHeadingElement>}
                    tabIndex={-1}
                    className="mb-5 font-display text-xl outline-none"
                  >
                    {es ? "Tus datos" : "Your details"}
                  </h2>
                  <div className="grid gap-5">
                    <TextField
                      id="nom"
                      label={es ? "Tu nombre" : "Your name"}
                      required
                      autoComplete="name"
                      value={form.name}
                      onChange={(v) => set("name", v)}
                      onBlur={() => set("name", cleanName(form.name))}
                      error={errors.name}
                    />
                    <TextField
                      id="mail"
                      label={es ? "Tu email" : "Your email"}
                      required
                      type="email"
                      autoComplete="email"
                      value={form.email}
                      onChange={(v) => set("email", v)}
                      onBlur={() => set("email", cleanEmail(form.email))}
                      error={errors.email}
                    />
                  </div>
                  <Checkbox
                    className="mt-7 mb-8 text-base text-arena-500"
                    checked={form.acceptsTerms}
                    onChange={(v) => set("acceptsTerms", v)}
                    error={!!errors.acceptsTerms}
                  >
                    {es ? "He leído y acepto los " : "I have read and accept the "}
                    <SiteLink href={`${href("terms", locale)}#cupones`} className="text-accent-light hover:text-ambar-500">
                      {es ? "términos y condiciones" : "terms and conditions"}
                    </SiteLink>
                    {es ? " y la " : " and the "}
                    <SiteLink href={href("privacy", locale)} className="text-accent-light hover:text-ambar-500">
                      {es ? "política de privacidad" : "privacy policy"}
                    </SiteLink>
                    {". "}
                    <span className="font-bold text-accent-light">*</span>
                    {errors.acceptsTerms && (
                      <span role="alert" className="mt-1.5 block text-brasa-300">
                        {errors.acceptsTerms}
                      </span>
                    )}
                  </Checkbox>
                  <button type="submit" className={cn(TX_BTN_LG, "w-full")}>
                    {es ? "Ver resumen" : "Review order"}
                  </button>
                  <BackButton es={es} onClick={() => goTo("recipient")} />
                </form>
              )}

              {step === "summary" && (
                <div>
                  <h2
                    ref={headingRef as React.RefObject<HTMLHeadingElement>}
                    tabIndex={-1}
                    className="mb-5 font-display text-xl outline-none"
                  >
                    {es ? "Revisa antes de pagar" : "Review before paying"}
                  </h2>
                  <dl className="divide-y divide-arena-800/70 border-y border-arena-800">
                    <SummaryRow label={es ? "Cupón" : "Gift card"} onEdit={() => goTo("amount")} es={es}>
                      <span className="text-lg font-bold text-accent-light tabular-nums">{eurGiftCard(value)}</span>
                    </SummaryRow>
                    <SummaryRow label={es ? "Para" : "To"} onEdit={() => goTo("recipient")} es={es}>
                      {form.recipientName}
                      <span className="block text-arena-500">{form.recipientEmail}</span>
                      <span className="block text-arena-500 tabular-nums">
                        {form.recipientDialCode} {formatPhone(form.recipientPhone)}
                      </span>
                    </SummaryRow>
                    <SummaryRow label={es ? "Mensaje" : "Message"} onEdit={() => goTo("recipient")} es={es}>
                      {form.message.trim() ? (
                        <span className="whitespace-pre-line">{form.message}</span>
                      ) : (
                        <span className="text-arena-650">{es ? "Sin mensaje" : "No message"}</span>
                      )}
                    </SummaryRow>
                    <SummaryRow label={es ? "De" : "From"} onEdit={() => goTo("details")} es={es}>
                      {form.name}
                      <span className="block text-arena-500">{form.email}</span>
                    </SummaryRow>
                  </dl>
                  <div className="mt-8">
                    <button type="button" onClick={pay} disabled={submitting} className={cn(TX_BTN_LG, "w-full")}>
                      {submitting
                        ? es
                          ? "Abriendo WhatsApp…"
                          : "Opening WhatsApp…"
                        : `${es ? "Pedir el cupón de" : "Order the"} ${eurGiftCard(value)} ${es ? "por WhatsApp" : "gift card via WhatsApp"}`}
                    </button>
                    {submitError && (
                      <p role="alert" className="mt-3 text-center text-base text-brasa-300">
                        {submitError}
                      </p>
                    )}
                    {notice && (
                      <div role="status" className="mt-3 rounded-card border border-arena-750 bg-arena-850 p-4 text-center text-base text-arena-100">
                        <p>{notice}</p>
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-4 inline-flex h-12 items-center gap-2 rounded-button bg-[#25D366] px-6 text-md font-semibold text-[#0b1a12] transition-colors hover:bg-[#1fb857]"
                        >
                          <WhatsAppIcon size={18} />
                          {es ? "Abrir WhatsApp" : "Open WhatsApp"}
                        </a>
                      </div>
                    )}
                    <BackButton es={es} onClick={() => goTo("details")} />
                  </div>
                  <p className="mt-3.5 text-center text-sm text-arena-650">
                    {es
                      ? "El pedido se envía por WhatsApp. Te indicamos cómo pagar y, al recibir el pago, enviamos el cupón."
                      : "The order is sent via WhatsApp. We tell you how to pay and, once we receive the payment, we send the gift card."}
                  </p>
                </div>
              )}
            </div>
          </div>
          <div className="max-lg:order-1 lg:sticky lg:top-24 lg:self-start">
            <GiftCardPreview locale={locale} value={value} code={code} valid={isValid} background={background} />
          </div>
        </div>
      </div>
    </section>
  );
}

