// Form controls of the source's booking / groups / gift card forms
// (TextField, TextareaField, SelectField, DateField, PhoneField, Checkbox) and
// the extra source SVG icons they use. Used only from client components.
import type { SVGProps } from "react";
import { btn } from "../ui";
import { DEFAULT_DIAL_CODE, DIAL_CODES, cleanDialCode, formatPhone, isListedDialCode, stripDialCode } from "./tx-validate";

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function Stroke({ size = 20, strokeWidth = 1.8, children, ...rest }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...rest}
    >
      {children}
    </svg>
  );
}

export const TxCheckIcon = (p: IconProps) => (
  <Stroke strokeWidth={3} {...p}>
    <path d="m5 13 4 4 10-10" />
  </Stroke>
);
export const TxPhoneIcon = (p: IconProps) => (
  <Stroke {...p}>
    <path d="M6.5 3.5 9 8l-2 2c1 2.4 2.6 4 5 5l2-2 4.5 2.5-1 3.5c-8-.5-13.5-6-14-14Z" />
  </Stroke>
);
export const TxClockIcon = (p: IconProps) => (
  <Stroke {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </Stroke>
);
export const TxPinIcon = (p: IconProps) => (
  <Stroke {...p}>
    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
    <circle cx="12" cy="10" r="3" />
  </Stroke>
);
export const TxCloseIcon = (p: IconProps) => (
  <Stroke {...p}>
    <path d="M6 6l12 12M18 6 6 18" />
  </Stroke>
);

const FRAME =
  "w-full rounded-field border-[1.5px] bg-arena-850 text-md text-arena-100 placeholder:text-arena-650 focus:border-arena-100 focus:outline-none";
const border = (error?: string | boolean) => (error ? "border-brasa-300" : "border-arena-600");

function FieldLabel({
  htmlFor,
  required,
  optional,
  children,
}: {
  htmlFor: string;
  required?: boolean;
  optional?: string;
  children: React.ReactNode;
}) {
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

function Chevron() {
  return (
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
  );
}

type Common = { id: string; label: string; error?: string; required?: boolean };

export function TextField({
  id,
  label,
  value,
  onChange,
  onBlur,
  error,
  type = "text",
  required,
  optional,
  autoComplete,
  placeholder,
}: Common & {
  value: string;
  onChange: (v: string) => void;
  onBlur?: () => void;
  type?: string;
  optional?: string;
  autoComplete?: string;
  placeholder?: string;
}) {
  return (
    <div>
      <FieldLabel htmlFor={id} required={required} optional={optional}>
        {label}
      </FieldLabel>
      <input
        id={id}
        type={type}
        value={value}
        autoComplete={autoComplete}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        inputMode={type === "email" ? "email" : type === "number" ? "numeric" : undefined}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`h-12 px-4 ${FRAME} ${border(error)}`}
      />
      <FieldError id={id} error={error} />
    </div>
  );
}

export function TextareaField({
  id,
  label,
  value,
  onChange,
  error,
  rows = 4,
  maxLength = 500,
  required,
  optional,
  placeholder,
  counter,
}: Common & {
  value: string;
  onChange: (v: string) => void;
  rows?: number;
  maxLength?: number;
  optional?: string;
  placeholder?: string;
  counter?: boolean;
}) {
  return (
    <div>
      <FieldLabel htmlFor={id} required={required} optional={optional}>
        {label}
      </FieldLabel>
      <textarea
        id={id}
        rows={rows}
        maxLength={maxLength}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`px-4 py-3 ${FRAME} ${border(error)}`}
      />
      {counter && (
        <p className="mt-1.5 text-right text-sm text-arena-650 tabular-nums">
          {value.length}/{maxLength}
        </p>
      )}
      <FieldError id={id} error={error} />
    </div>
  );
}

export function SelectField({
  id,
  label,
  value,
  onChange,
  error,
  required,
  disabled,
  children,
}: Common & { value: string; onChange: (v: string) => void; disabled?: boolean; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <FieldLabel htmlFor={id} required={required}>
        {label}
      </FieldLabel>
      <div className="relative">
        <select
          id={id}
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`h-12 cursor-pointer appearance-none pr-11 pl-4 disabled:opacity-[.55] ${FRAME} ${border(error)}`}
        >
          {children}
        </select>
        <Chevron />
      </div>
      <FieldError id={id} error={error} />
    </div>
  );
}

export function DateField({
  id,
  label,
  value,
  onChange,
  min,
  max,
  error,
  required,
}: Common & { value: string; onChange: (v: string) => void; min?: string; max?: string }) {
  return (
    <div className="min-w-0">
      <FieldLabel htmlFor={id} required={required}>
        {label}
      </FieldLabel>
      <input
        id={id}
        type="date"
        value={value}
        min={min}
        max={max}
        onChange={(e) => onChange(e.target.value)}
        onClick={(e) => {
          try {
            e.currentTarget.showPicker();
          } catch {
            /* not supported */
          }
        }}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`h-12 max-w-full min-w-0 cursor-pointer appearance-none px-4 [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-70 [&::-webkit-date-and-time-value]:text-left ${FRAME} ${border(error)}`}
      />
      <FieldError id={id} error={error} />
    </div>
  );
}

const OTHER = "__otro";

export function PhoneField({
  id = "phone",
  locale,
  dialCode,
  phone,
  onDialCode,
  onPhone,
  error,
  required,
  optional,
  label,
  autoCompleteSection,
}: {
  id?: string;
  locale: "es" | "en";
  dialCode: string;
  phone: string;
  onDialCode: (v: string) => void;
  onPhone: (v: string) => void;
  error?: string;
  required?: boolean;
  optional?: string;
  label?: string;
  autoCompleteSection?: string;
}) {
  const es = locale === "es";
  const custom = !isListedDialCode(dialCode);
  const ac = (t: string) => (autoCompleteSection ? `${autoCompleteSection} ${t}` : "off");
  return (
    <div>
      <FieldLabel htmlFor={id} required={required} optional={optional}>
        {label ?? (es ? "Teléfono" : "Phone")}
      </FieldLabel>
      <div
        className={`flex h-12 overflow-hidden rounded-field border-[1.5px] bg-arena-850 focus-within:border-arena-100 ${border(error)}`}
      >
        {custom ? (
          <input
            type="text"
            inputMode="tel"
            autoFocus
            autoComplete={ac("tel-country-code")}
            placeholder="+000"
            value={dialCode}
            aria-label={es ? "Prefijo del país" : "Country code"}
            onChange={(e) => onDialCode(e.target.value.replace(/[^\d+]/g, "").slice(0, 5))}
            onBlur={() => onDialCode(cleanDialCode(dialCode))}
            className="w-[5.5rem] shrink-0 border-r border-arena-800 bg-arena-850 pr-2 pl-4 text-md text-arena-100 tabular-nums placeholder:text-arena-650 focus:outline-none"
          />
        ) : (
          <select
            value={dialCode}
            onChange={(e) => onDialCode(e.target.value === OTHER ? "" : e.target.value)}
            autoComplete={ac("tel-country-code")}
            aria-label={es ? "Prefijo del país" : "Country code"}
            className="border-r border-arena-800 bg-arena-850 pr-2 pl-4 text-md text-arena-100 tabular-nums focus:outline-none"
          >
            {DIAL_CODES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
            <option value={OTHER}>{es ? "Otro…" : "Other…"}</option>
          </select>
        )}
        <input
          id={id}
          type="tel"
          inputMode="tel"
          autoComplete={ac("tel-national")}
          placeholder="612 34 56 78"
          value={phone}
          onChange={(e) => onPhone(e.target.value)}
          onBlur={() => onPhone(phone ? formatPhone(stripDialCode(phone, dialCode)) : "")}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          className="min-w-0 flex-1 bg-arena-850 px-4 text-md text-arena-100 tabular-nums placeholder:text-arena-650 focus:outline-none"
        />
      </div>
      {error ? (
        <FieldError id={id} error={error} />
      ) : custom ? (
        <p className="mt-1.5 text-sm text-arena-500">
          {es ? "Escribe el prefijo del país, como +52. " : "Type the country code, like +52. "}
          <button
            type="button"
            onClick={() => onDialCode(DEFAULT_DIAL_CODE)}
            className="text-accent-light underline-offset-4 hover:text-ambar-500 hover:underline"
          >
            {es ? "Volver a la lista" : "Back to the list"}
          </button>
        </p>
      ) : null}
    </div>
  );
}

export function Checkbox({
  className = "",
  error,
  children,
  checked,
  onChange,
}: {
  className?: string;
  error?: boolean;
  children: React.ReactNode;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className={`flex cursor-pointer items-start gap-3 ${className}`}>
      <span className="relative mt-0.5 flex shrink-0">
        <input
          type="checkbox"
          aria-invalid={error || undefined}
          className="peer sr-only"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
        />
        <span
          aria-hidden="true"
          className={`flex h-6 w-6 items-center justify-center rounded-pill border-[1.5px] bg-arena-850 text-transparent transition-colors peer-checked:border-accent peer-checked:bg-brasa-500 peer-checked:text-arena-50 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ambar-500 peer-disabled:opacity-[.38] ${error ? "border-brasa-300" : "border-arena-600"}`}
        >
          <TxCheckIcon size={14} />
        </span>
      </span>
      <span className="min-w-0">{children}</span>
    </label>
  );
}

/** Success panel used after sending the groups enquiry. */
export function WhatsAppIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35ZM12.05 21.5h-.01a9.45 9.45 0 0 1-4.82-1.32l-.35-.21-3.58.94.96-3.49-.23-.36a9.45 9.45 0 0 1-1.45-5.04c0-5.22 4.25-9.47 9.48-9.47 2.53 0 4.91.99 6.7 2.78a9.42 9.42 0 0 1 2.77 6.7c0 5.22-4.25 9.47-9.47 9.47Zm8.06-17.53A11.33 11.33 0 0 0 12.05.63C5.77.63.66 5.74.66 12.02c0 2.01.52 3.97 1.52 5.7L.56 23.63l6.04-1.58a11.36 11.36 0 0 0 5.44 1.39h.01c6.28 0 11.39-5.11 11.39-11.39 0-3.04-1.18-5.9-3.33-8.05Z" />
    </svg>
  );
}

export function SentNotice({
  title,
  text,
  phone,
  whatsapp,
  className = "",
}: {
  title: string;
  text: string;
  phone?: string;
  /** wa.me link with the prefilled message, shown as "Abrir WhatsApp" in case it didn't open. */
  whatsapp?: { url: string; label: string };
  className?: string;
}) {
  return (
    <div className={`flex flex-col items-center justify-center p-6 text-center md:p-10 ${className}`}>
      <span
        aria-hidden="true"
        className="mb-6 flex h-16 w-16 items-center justify-center rounded-pill bg-[#2e5d4b] text-arena-50"
      >
        <TxCheckIcon size={30} />
      </span>
      <h2 className="mb-3 text-2xl md:text-3xl">{title}</h2>
      <p className="max-w-[46ch] text-base text-arena-500">{text}</p>
      {whatsapp && (
        <a
          href={whatsapp.url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 inline-flex h-12 items-center gap-2 rounded-button border-[1.5px] border-transparent bg-[#25D366] px-6 text-md font-semibold text-[#0b1a12] transition-colors hover:bg-[#1fb857]"
        >
          <WhatsAppIcon size={18} />
          {whatsapp.label}
        </a>
      )}
      {phone && (
        <a
          href={`tel:+34${phone}`}
          className="mt-6 inline-flex h-12 items-center gap-2 rounded-button border-[1.5px] border-arena-600 px-6 text-md font-semibold hover:border-arena-500"
        >
          <TxPhoneIcon size={18} className="text-accent-light" />
          <span className="tabular-nums">{`${phone.slice(0, 3)} ${phone.slice(3, 5)} ${phone.slice(5, 7)} ${phone.slice(7)}`}</span>
        </a>
      )}
    </div>
  );
}

/**
 * Large primary button. The source's "lg" button carries both text-md and
 * text-lg and renders at 17px (text-md wins in its CSS); in this build text-lg
 * wins, so the duplicate size is dropped here to match.
 */
export const TX_BTN_LG = btn.primaryLg.replace(" text-lg", "");
export const TX_BTN_GHOST_LG = `${btn.outline} h-14 px-8 max-sm:w-full`;
