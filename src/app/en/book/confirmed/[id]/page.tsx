import type { Metadata } from "next";
import { BookConfirmedPage } from "@/components/sites/bombaybabu/pages/book-confirmed";

export const metadata: Metadata = {
  title: { absolute: "Booking confirmed | Bombay Babu" },
  robots: { index: false, follow: true },
};

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <BookConfirmedPage id={id} locale="en" />;
}
