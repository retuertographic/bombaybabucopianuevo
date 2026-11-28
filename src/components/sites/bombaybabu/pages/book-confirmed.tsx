// /reservar/confirmada/<id> · /en/book/confirmed/<id>: the page the source opens
// after a successful booking. The source only renders it for real bookings, so
// its exact copy could not be captured; it follows the source's result-page
// pattern (see /cupon/error) with the booking summary card of the booking form.
import { notFound } from "next/navigation";
import { restaurantBySlug, type Locale } from "@/lib/cms";
import { href } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { SiteLink } from "../ui";
import { TX_BTN_GHOST_LG, TX_BTN_LG } from "./tx-fields";
import { decodeBookingId } from "./book-booking-id";
import { formatLandline, shortDate, telHref } from "./tx-validate";

const COPY = {
  es: {
    title: "Mesa reservada",
    text: (name: string) =>
      `Gracias, ${name}. Te hemos mandado la confirmación por email. Si no vais a poder venir o cambia algo, llama al restaurante.`,
    booking: "Tu reserva",
    guests: (n: number) => `${n} ${n === 1 ? "persona" : "personas"}`,
    menu: "Ver la carta",
    home: "Ir al inicio",
    hold: "Guardamos la mesa quince minutos. Si vas a llegar más tarde, llámanos:",
  },
  en: {
    title: "Table booked",
    text: (name: string) =>
      `Thank you, ${name}. We have emailed you the confirmation. If you cannot make it or anything changes, call the restaurant.`,
    booking: "Your booking",
    guests: (n: number) => `${n} ${n === 1 ? "guest" : "guests"}`,
    menu: "See the menu",
    home: "Go to home",
    hold: "We hold the table for fifteen minutes. If you are running late, call us:",
  },
};

const Icon = ({ size, children, className }: { size: number; children: React.ReactNode; className?: string }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={className}
  >
    {children}
  </svg>
);

export function BookConfirmedPage({ id, locale }: { id: string; locale: Locale }) {
  const b = decodeBookingId(id);
  const r = b && restaurantBySlug(b.r);
  if (!b || !r) notFound();
  const c = COPY[locale];
  const phone = (r.phone as string) ?? "";
  return (
    <section className="py-6 md:py-28">
      <div className="container-bb">
        <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
          <span
            aria-hidden="true"
            className="mb-6 flex h-16 w-16 items-center justify-center rounded-pill bg-[#2e5d4b] text-arena-50"
          >
            <Icon size={30}>
              <path d="m5 13 4 4 10-10" strokeWidth="3" />
            </Icon>
          </span>
          <h1 className="mb-4 text-2xl leading-[1.1] md:text-[52px] md:leading-[1.06]">{c.title}</h1>
          <p className="max-w-[52ch] text-base text-arena-500 md:text-lg">{c.text(b.n)}</p>
          <div className="mt-8 w-full rounded-card border border-arena-750 bg-arena-850 p-5 text-left">
            <p className="mb-3 text-2xs font-bold tracking-[.18em] text-arena-650 uppercase">{c.booking}</p>
            <p className="mb-1.5 flex items-center gap-2 text-base font-semibold">
              <Icon size={16} className="shrink-0 text-accent-light">
                <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                <circle cx="12" cy="10" r="3" />
              </Icon>
              {r.name}
            </p>
            <p className="flex flex-wrap items-center gap-x-2 text-base text-arena-500">
              <Icon size={15} className="shrink-0">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 2" />
              </Icon>
              <span>{shortDate(b.d, locale)}</span>
              <span className="text-arena-700">·</span>
              <span className="font-semibold text-arena-100 tabular-nums">{b.t}</span>
              <span className="text-arena-700">·</span>
              <span>{c.guests(b.p)}</span>
            </p>
          </div>
          <div className="mt-8 flex w-full flex-col items-center gap-3 sm:w-auto sm:flex-row">
            <SiteLink href={href("menus", locale)} className={cn(TX_BTN_LG, "w-full sm:w-auto")}>
              {c.menu}
            </SiteLink>
            <SiteLink href={href("home", locale)} className={cn(TX_BTN_GHOST_LG, "w-full sm:w-auto")}>
              {c.home}
            </SiteLink>
          </div>
          {phone && (
            <p className="mt-8 text-base text-arena-650">
              {c.hold}{" "}
              <a href={telHref(phone)} className="text-accent-light underline-offset-4 hover:text-ambar-500 hover:underline">
                {formatLandline(phone)}
              </a>
              .
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
