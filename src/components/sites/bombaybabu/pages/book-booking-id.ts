// Booking reference used in /reservar/confirmada/<id>. The local API has no
// database, so the id carries the booking summary itself (base64url JSON).
// Replace with the real booking provider's id once it is wired up.

export type BookingSummary = { r: string; d: string; t: string; p: number; n: string };

export function encodeBookingId(b: BookingSummary): string {
  return Buffer.from(JSON.stringify(b), "utf8").toString("base64url");
}

export function decodeBookingId(id: string): BookingSummary | null {
  try {
    const b = JSON.parse(Buffer.from(decodeURIComponent(id), "base64url").toString("utf8")) as BookingSummary;
    if (
      typeof b?.r === "string" &&
      /^\d{4}-\d{2}-\d{2}$/.test(b.d) &&
      /^\d{2}:\d{2}$/.test(b.t) &&
      Number.isInteger(b.p) &&
      typeof b.n === "string"
    )
      return b;
  } catch {
    /* invalid id */
  }
  return null;
}
