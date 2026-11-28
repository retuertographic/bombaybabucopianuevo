// /cupon/error · /en/gift-card/error: where the payment gateway sends the buyer
// back when the payment is cancelled (copied from the source).
import type { Locale } from "@/lib/cms";
import { href } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { SiteLink } from "../ui";
import { TX_BTN_GHOST_LG, TX_BTN_LG } from "./tx-fields";

const COPY = {
  es: {
    title: "Pago cancelado",
    text: "No se ha hecho ningún cargo y el cupón no se ha enviado. Lo que habías escrito sigue guardado, así que puedes retomarlo donde lo dejaste.",
    resume: "Retomar la compra",
    home: "Ir al inicio",
    help: "¿Algo no funcionó? Escríbenos a ",
  },
  en: {
    title: "Payment cancelled",
    text: "No charge was made and no gift card was sent. What you had filled in is still saved, so you can pick up where you left off.",
    resume: "Resume the purchase",
    home: "Go home",
    help: "Something went wrong? Write to us at ",
  },
};

export function GiftCardErrorPage({ locale }: { locale: Locale }) {
  const c = COPY[locale];
  return (
    <section className="py-6 md:py-28">
      <div className="container-bb">
        <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
          <span
            aria-hidden="true"
            className="mb-6 flex h-16 w-16 items-center justify-center rounded-pill border-[1.5px] border-arena-600 text-arena-500"
          >
            <svg
              width="30"
              height="30"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </span>
          <h1 className="mb-4 text-2xl leading-[1.1] md:text-[52px] md:leading-[1.06]">{c.title}</h1>
          <p className="max-w-[52ch] text-base text-arena-500 md:text-lg">{c.text}</p>
          <div className="mt-8 flex w-full flex-col items-center gap-3 sm:w-auto sm:flex-row">
            <SiteLink href={href("giftCard", locale)} className={cn(TX_BTN_LG, "w-full sm:w-auto")}>
              {c.resume}
            </SiteLink>
            <SiteLink href={href("home", locale)} className={cn(TX_BTN_GHOST_LG, "w-full sm:w-auto")}>
              {c.home}
            </SiteLink>
          </div>
          <p className="mt-8 text-base text-arena-650">
            {c.help}
            <a
              href="mailto:bookings@bombay-babu.com"
              className="text-accent-light underline-offset-4 hover:text-ambar-500 hover:underline"
            >
              bookings@bombay-babu.com
            </a>
            .
          </p>
        </div>
      </div>
    </section>
  );
}
