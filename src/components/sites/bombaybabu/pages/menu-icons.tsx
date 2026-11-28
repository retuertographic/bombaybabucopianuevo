// SVG icons copied from the source menu pages (allergens, chilli scale, view toggle, dish dialog).
import type { ReactNode } from "react";

/** Allergen glyph paths (24×24, stroke 1.7), keyed by the CMS allergen id. */
const ALLERGEN_PATHS: Record<string, ReactNode> = {
  apio: (
    <>
      <path d="M8 21c-.6-5 .2-9 1.4-13M12 21V8M16 21c.6-5-.2-9-1.4-13" />
      <path d="M6.4 8c1-2 3-3.2 5.6-3.2S16.6 6 17.6 8c-1.7.9-3.6 1.3-5.6 1.3S8.1 8.9 6.4 8Z" />
    </>
  ),
  gluten: (
    <>
      <path d="M12 21v-8.5M12 12.5V3" />
      <path d="M12 12.5c-2.2 0-4-1.7-4-3.7 2.2 0 4 1.7 4 3.7ZM12 12.5c2.2 0 4-1.7 4-3.7-2.2 0-4 1.7-4 3.7Z" />
      <path d="M12 8.2c-2.2 0-4-1.7-4-3.7 2.2 0 4 1.7 4 3.7ZM12 8.2c2.2 0 4-1.7 4-3.7-2.2 0-4 1.7-4 3.7Z" />
    </>
  ),
  crustaceos: (
    <>
      <path d="M17.5 7.5c-4.8 0-8.5 3.1-8.5 6.8 0 2.6 1.9 4.4 4.6 4.4 2.1 0 3.8-1 4.9-2.6" />
      <path d="M9 14.3c-2.7 0-4.4-1.6-4.4-3.7M17.5 7.5c1.7 0 3.1-1 3.7-2.2" />
      <circle cx="16.2" cy="9.9" r=".95" fill="currentColor" stroke="none" />
    </>
  ),
  huevos: <path d="M12 3.2c3.4 0 6.2 4.3 6.2 8.6a6.2 6.2 0 0 1-12.4 0C5.8 7.5 8.6 3.2 12 3.2Z" />,
  pescado: (
    <>
      <path d="M16.4 12c0 3-3.1 5.5-7 5.5-1.6 0-3-.4-4.2-1.1.6-1.3.9-2.8.9-4.4s-.3-3.1-.9-4.4c1.2-.7 2.6-1.1 4.2-1.1 3.9 0 7 2.5 7 5.5Z" />
      <path d="M16.4 12c1.2-1 2.7-1.7 4.6-2-.6 1.3-.8 2.7 0 4-1.9-.3-3.4-1-4.6-2Z" />
      <circle cx="9.8" cy="10.4" r=".95" fill="currentColor" stroke="none" />
    </>
  ),
  altramuces: (
    <>
      <path d="M12 21v-6" />
      <path d="M12 3c2 1.3 3.1 3.2 3.1 5.6S13.8 13.1 12 15c-1.8-1.9-3.1-4-3.1-6.4S10 4.3 12 3Z" />
      <path d="M9.5 7.4h5M9.1 10.6h5.8" />
    </>
  ),
  leche: (
    <>
      <path d="M7.6 8.6h8.8V20a1 1 0 0 1-1 1H8.6a1 1 0 0 1-1-1V8.6Z" />
      <path d="m7.6 8.6 2-5.6h4.8l2 5.6M12 3v5.6" />
    </>
  ),
  moluscos: (
    <>
      <path d="M4 15.2C4 10 7.6 5.9 12 5.9s8 4.1 8 9.3c0 1.7-1.1 3-2.5 3h-11C5.1 18.2 4 16.9 4 15.2Z" />
      <path d="M12 6v12.2M8.1 6.8 6.6 18.2M15.9 6.8l1.5 11.4" />
    </>
  ),
  mostaza: (
    <>
      <path d="M8 9.4h8V19a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2V9.4Z" />
      <path d="M9.6 9.4V6.6h4.8v2.8M10.6 6.6V3.6h2.8v3" />
    </>
  ),
  "frutos-secos": (
    <>
      <path d="M12 21c-4 0-7-3.5-7-8.1C5 7.3 8.4 3.6 12 3.6s7 3.7 7 9.3c0 4.6-3 8.1-7 8.1Z" />
      <path d="M12 4.2v16.6" />
      <path d="M12 9.2c-1.6 0-3 1-3.7 2.6M12 9.2c1.6 0 3 1 3.7 2.6M12 14.7c-1.4 0-2.7.8-3.3 2.1M12 14.7c1.4 0 2.7.8 3.3 2.1" />
    </>
  ),
  cacahuetes: (
    <>
      <path d="M12 3c2.5 0 4.5 1.8 4.5 4.1 0 1.4-.6 2.3-1.1 3.1-.5.7-.9 1.3-.9 2.3s.4 1.6.9 2.3c.5.8 1.1 1.7 1.1 3.1 0 2.3-2 4.1-4.5 4.1s-4.5-1.8-4.5-4.1c0-1.4.6-2.3 1.1-3.1.5-.7.9-1.3.9-2.3s-.4-1.6-.9-2.3c-.5-.8-1.1-1.7-1.1-3.1C7.5 4.8 9.5 3 12 3Z" />
      <path d="M10.2 6.6h3.6M10.2 18h3.6" />
    </>
  ),
  sesamo: (
    <>
      <ellipse cx="8.9" cy="8.4" rx="2.3" ry="3.3" transform="rotate(-28 8.9 8.4)" />
      <ellipse cx="15.4" cy="11.2" rx="2.3" ry="3.3" transform="rotate(22 15.4 11.2)" />
      <ellipse cx="10.4" cy="16.6" rx="2.3" ry="3.3" transform="rotate(-8 10.4 16.6)" />
    </>
  ),
  soja: (
    <>
      <path d="M5.4 14.8c-1.4-2.7.5-6.3 4.2-8.1s7.9-1.2 9.3 1.5c1.4 2.7-.5 6.3-4.2 8.1s-7.9 1.2-9.3-1.5Z" />
      <circle cx="9.4" cy="12.6" r="1.4" />
      <circle cx="14.2" cy="10.2" r="1.4" />
    </>
  ),
  sulfitos: (
    <>
      <path d="M10 3h4v4.3l2.3 3.3c.5.6.7 1.4.7 2.2V19a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2v-6.2c0-.8.2-1.6.7-2.2L10 7.3V3Z" />
      <path d="M7.2 14.2h9.6" />
    </>
  ),
};

export function AllergenIcon({ id, size }: { id: string; size: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="shrink-0 text-accent-light"
    >
      {ALLERGEN_PATHS[id]}
    </svg>
  );
}

/** Hidden sprite with the chilli/flame symbol referenced by <ChilliScale>. */
export function FlameSprite() {
  return (
    <svg aria-hidden="true" width="0" height="0" className="absolute">
      <symbol id="ico-flame" viewBox="0 0 24 24">
        <path d="M12 22c4.4 0 7-2.9 7-6.6 0-3.2-1.9-5.2-3.3-6.8-.4 1.3-1.1 2.2-2 2.7.2-3-1-6.5-4-8.3.2 2.6-1.2 4.2-2.6 5.7C5.7 10.2 5 12.1 5 14.4 5 18.4 8 22 12 22Z" />
      </symbol>
    </svg>
  );
}

/** Five flames, the first `level` filled (source: 14px in dish rows, 18px in the scale). */
export function ChilliScale({ level, size }: { level: number; size: number }) {
  const gap = size === 18 ? 20 : 16;
  return (
    <svg
      aria-hidden="true"
      width={gap * 4 + size}
      height={size}
      className="shrink-0"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {[0, 1, 2, 3, 4].map((i) => (
        <use
          key={i}
          href="#ico-flame"
          x={i * gap}
          width={size}
          height={size}
          className={i < level ? "text-brasa-500" : "text-arena-750"}
          fill={i < level ? "currentColor" : "none"}
        />
      ))}
    </svg>
  );
}

function Stroke({ size, width = 1.8, children }: { size: number; width?: number; children: ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

export const GridIcon = () => (
  <Stroke size={17}>
    <rect x="3" y="3" width="7" height="7" rx="1.5" />
    <rect x="14" y="3" width="7" height="7" rx="1.5" />
    <rect x="3" y="14" width="7" height="7" rx="1.5" />
    <rect x="14" y="14" width="7" height="7" rx="1.5" />
  </Stroke>
);

export const ListIcon = () => (
  <Stroke size={17}>
    <path d="M8 6h13M8 12h13M8 18h13" />
    <path d="M3 6h.01M3 12h.01M3 18h.01" strokeWidth="2.6" />
  </Stroke>
);

export const PrevIcon = () => (
  <Stroke size={22}>
    <path d="m15 5-7 7 7 7" />
  </Stroke>
);

export const NextIcon = () => (
  <Stroke size={22}>
    <path d="m9 5 7 7-7 7" />
  </Stroke>
);

export const CloseSmallIcon = () => (
  <Stroke size={20}>
    <path d="M6 6l12 12M18 6 6 18" />
  </Stroke>
);

export const PlusIcon = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
  >
    <path d="M12 5v14M5 12h14" />
  </svg>
);
