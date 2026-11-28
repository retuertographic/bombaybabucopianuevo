// "Pedir a domicilio" / "Order delivery" (CMS page `pedir`): the selected
// restaurant's order channels (own platform, Glovo, Uber Eats) + FAQ.
import { alt, image, page, restaurants, t, type Locale } from "@/lib/cms";
import { OrderChannels, type OrderChannel } from "./order-channels";
import { TxFaq } from "./tx-faq";

const CHANNELS = ["own", "glovo", "uber"] as const;

function channelsByRestaurant(locale: Locale): Record<string, OrderChannel[]> {
  return Object.fromEntries(
    restaurants().map((r) => [
      r.slug.current as string,
      CHANNELS.filter((id) => r.orderChannels?.[id]).map((id) => {
        const c = r.orderChannels[id];
        return {
          id,
          name: t(c.title, locale),
          text: t(c.text, locale),
          url: (c.url as string | undefined) || null,
          featured: !!c.recommended,
          photo: image(c.photo)?.src ?? null,
          alt: alt(c.photo, locale),
        };
      }),
    ]),
  );
}

export function OrderPage({ locale }: { locale: Locale }) {
  const doc = page("pedir");
  return (
    <>
      <OrderChannels
        locale={locale}
        title={t(doc?.title, locale) || (locale === "es" ? "A domicilio o para recoger" : "Delivered or to collect")}
        intro={t(doc?.intro, locale)}
        channels={channelsByRestaurant(locale)}
      />
      <TxFaq faq={doc?.faq} locale={locale} />
    </>
  );
}
