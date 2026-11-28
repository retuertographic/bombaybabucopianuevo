// "Cupón regalo" / "Gift card" (CMS page `cupon` + siteSettings.giftCard).
import { image, page, siteSettings, t, type Locale } from "@/lib/cms";
import { GiftCardPurchase } from "./gift-card-flow";
import { TxFaq } from "./tx-faq";

export function GiftCardPage({ locale }: { locale: Locale }) {
  const doc = page("cupon");
  const gc = siteSettings().giftCard ?? {};
  const rules = {
    amounts: (gc.amounts as number[] | undefined) ?? [30, 60, 120],
    min: (gc.minAmount as number | undefined) ?? 30,
    max: (gc.maxAmount as number | undefined) ?? 500,
  };
  return (
    <>
      <GiftCardPurchase
        locale={locale}
        title={t(doc?.title, locale) || (locale === "es" ? "Cupón regalo" : "Gift card")}
        intro={t(doc?.intro, locale)}
        rules={rules}
        background={image(gc.background)?.src ?? null}
      />
      <TxFaq faq={doc?.faq} locale={locale} />
    </>
  );
}
