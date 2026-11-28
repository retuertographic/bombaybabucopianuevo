# Bombay Babu — home (es) clone brief

Source: https://website-bombaybabu-nextjs.vercel.app/ (Next.js + Tailwind v4, Sanity CMS images).
Local route: `/` → `src/app/page.tsx`, components in `src/components/sites/bombaybabu/`, assets in `public/sites/bombaybabu/`.

## Tokens (from the compiled CSS)
- Fonts: Fraunces (variable, display/headings), Karla (body). Files copied from the source (`fonts/`).
- Palette `arena-*` (dark petrol), accent overridden on `<html>`: `#9E2A55` / hover `#85234A` / light `#E4779F`; stars `ambar-500 #e9a227`.
- `container-bb`: max 1180px, padding 20px (40px ≥768px). Radii: card 24px, field 16px, pill.
- Animations: kenburns (hero, 14s), rise / rise-late, pop, fade, `rellenar` (carousel progress), scroll reveal on each section container.

## Sections (top → bottom)
1. Sticky header (location button · logo · menu). Transparent at top, `bg-arena-950/95` + border once scrolled.
2. Hero 100svh, photo + scrim, H1 72px (desktop), "Reservar mesa" button (desktop only).
3. Cartas y menús — 4 cards (3:4 ≥sm, 16:10 mobile), "Novedad" badge on Kebabs.
4. Ocho restaurantes — text card + auto carousel (8 slides, 5s, progress tabs).
5. Plato destacado — Butter Masala.
6. Reseñas — 16 Google reviews, scroll-snap, pages 4/8/16 by width, autoplay, click opens modal.
7. Cupón, Pedido a domicilio, Reserva tu mesa (photo = chosen restaurant).
8. Footer (social, restaurantes, cartas, acciones, language, legal) + mobile bottom dock.

## Behaviour
- First visit: cookie dialog → location picker ("¿Dónde cenamos hoy?"). Uses the source's localStorage keys `bb_consentimiento`, `bb_ubicacion`; selection saved in `bb_restaurante`.
- Menu overlay (dialog) with featured dish card + nav + language dropdown.

## Whole-site clone (all 62 source URLs + /carta/empresas)
- Content: `src/content/cms.json` is a snapshot of the source's public Sanity dataset (gift-card orders with
  buyer personal data and the restaurants' redeem passwords were excluded). Images in `public/sites/bombaybabu/cms/`.
  Access via `src/lib/cms.ts` (server-only).
- Routing: Spanish at the root, English under `/en` with translated URLs (`src/lib/routes.ts`), two root
  layouts (`src/app/(es)`, `src/app/en`). Language switcher maps every page to its equivalent.
- Pages: home, cartas + 10 menus, restaurantes + 8 restaurants + offers, reservar (+ confirmation), pedir,
  cupon (+ payment error), nosotros, contacto, halal, legal, terminos, privacidad, cookies — es and en.
- Forms are sent through WhatsApp click-to-chat (`src/components/sites/bombaybabu/whatsapp.ts`): after
  validation the visitor's WhatsApp opens with the message prefilled and they press Send. Booking, groups and
  contact go to the chosen restaurant's mobile (CMS `mobile`); gift-card orders go to +34 660 29 29 29
  (`GIFT_CARD_WHATSAPP`). Free time slots are still computed by `/api/reservas/disponibilidad`.
- No link points to the source domain (verified by crawling all 66 local pages).
