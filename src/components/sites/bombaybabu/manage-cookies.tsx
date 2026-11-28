"use client";

import { useSiteState } from "./site-state";

export function ManageCookiesButton({ label }: { label: string }) {
  const { openDialog } = useSiteState();
  return (
    <button
      type="button"
      onClick={() => openDialog("cookies")}
      className="inline-flex min-h-11 items-center hover:text-accent-light"
    >
      {label}
    </button>
  );
}
