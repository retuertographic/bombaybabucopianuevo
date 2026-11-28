"use client";

// Certificate thumbnail that opens the full document in a lightbox (as on the source).
import Image from "next/image";
import { useCallback, useState } from "react";
import { CloseIcon, SearchIcon } from "../icons";
import { Modal } from "../modal";
import { IMAGE_BG } from "../ui";

export function CertificateZoom({
  src,
  label,
  viewLabel,
  closeLabel,
}: {
  src: string;
  label: string;
  viewLabel: string;
  closeLabel: string;
}) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`${viewLabel}: ${label}`}
        className="group relative block w-full cursor-zoom-in overflow-hidden min-h-[320px] border-t border-arena-800 md:min-h-full md:border-t-0 md:border-l"
      >
        <div className={`${IMAGE_BG} absolute inset-0`}>
          <Image
            src={src}
            alt={label}
            fill
            sizes="(min-width: 768px) 40vw, 100vw"
            draggable={false}
            className="object-cover"
            style={{ objectPosition: "top center" }}
          />
        </div>
        <span
          aria-hidden="true"
          className="absolute inset-0 flex items-center justify-center bg-arena-950/70 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
        >
          <span className="inline-flex items-center gap-2 rounded-pill border-[1.5px] border-arena-100/40 px-4 py-2 text-base font-semibold text-arena-100">
            <SearchIcon size={17} />
            {viewLabel}
          </span>
        </span>
      </button>
      <Modal open={open} onClose={close} label={label} className="flex animate-fade flex-col bg-arena-950/95 p-4 md:p-8">
        <div className="flex justify-end">
          <button
            type="button"
            onClick={close}
            aria-label={closeLabel}
            className="flex h-12 w-12 items-center justify-center rounded-pill border-[1.5px] border-arena-600 text-arena-100 hover:border-arena-500"
          >
            <CloseIcon size={20} />
          </button>
        </div>
        <div className="relative min-h-0 flex-1">
          <Image src={src} alt={label} fill sizes="100vw" className="object-contain" />
        </div>
        <p className="mt-4 text-center text-base text-arena-500">{label}</p>
      </Modal>
    </>
  );
}
