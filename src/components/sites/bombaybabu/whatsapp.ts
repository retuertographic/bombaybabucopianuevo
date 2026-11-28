// Sending forms through WhatsApp click-to-chat (https://wa.me/<number>?text=...).
// The visitor's WhatsApp (app or web) opens with the message already written;
// they only have to press Send. No API keys or accounts involved.

/** Destination for gift-card orders (not tied to a restaurant). */
export const GIFT_CARD_WHATSAPP = "34660292929";

/** wa.me link: `number` in international format without "+" (e.g. 34606549534). */
export function whatsappUrl(number: string, text: string): string {
  return `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
}

/**
 * Opens WhatsApp in a new tab. Must be called synchronously inside the submit
 * handler (a user gesture), otherwise browsers block it as a pop-up. If it is
 * blocked anyway, the current tab navigates to WhatsApp instead.
 */
export function openWhatsApp(url: string): void {
  const w = window.open(url, "_blank", "noopener,noreferrer");
  if (!w) window.location.href = url;
}

/** Builds a message from labelled lines, skipping empty values. */
export function whatsappMessage(title: string, lines: [label: string, value: string | number | undefined | null][]): string {
  const body = lines
    .filter(([, v]) => v !== undefined && v !== null && String(v).trim() !== "")
    .map(([l, v]) => `*${l}:* ${String(v).trim()}`)
    .join("\n");
  return `${title}\n\n${body}`;
}
