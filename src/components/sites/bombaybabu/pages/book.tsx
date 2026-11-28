// "Reservar mesa" / "Book a table" (CMS page `reservar`).
import { page, restaurants, t, type Locale } from "@/lib/cms";
import { BookingFlow, type BookingRestaurantInfo } from "./book-flow";
import { TxFaq } from "./tx-faq";
import { todayCanary } from "./tx-validate";

export function bookingInfo(): Record<string, BookingRestaurantInfo> {
  return Object.fromEntries(
    restaurants().map((r) => [
      r.slug.current as string,
      {
        phone: (r.phone as string) ?? "",
        opens: (r.openingHours?.opens as string) ?? "13:00",
        closes: (r.openingHours?.closes as string) ?? "23:30",
      },
    ]),
  );
}

export function BookPage({ locale }: { locale: Locale }) {
  const doc = page("reservar");
  return (
    <>
      <BookingFlow
        locale={locale}
        title={t(doc?.title, locale) || (locale === "es" ? "Reservar" : "Book")}
        intro={t(doc?.intro, locale)}
        info={bookingInfo()}
        today={todayCanary()}
      />
      <TxFaq faq={doc?.faq} locale={locale} />
    </>
  );
}
