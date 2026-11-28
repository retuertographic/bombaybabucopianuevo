import type { Metadata } from "next";
import { GiftCardErrorPage } from "@/components/sites/bombaybabu/pages/gift-card-error";

export const metadata: Metadata = {
  title: { absolute: "Pago cancelado | Bombay Babu" },
  robots: { index: false, follow: true },
};

export default function Page() {
  return <GiftCardErrorPage locale="es" />;
}
