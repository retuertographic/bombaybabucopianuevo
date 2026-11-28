"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CloseIcon, StarIcon } from "./icons";
import { Modal } from "./modal";
import { useSiteState } from "./site-state";

export type ReviewItem = { name: string; place: string; text: string; rating: number };
const PAGE_MS = 7000; // source: 7s per page

function Stars({ rating, label }: { rating: number; label: string }) {
  return (
    <div className="flex gap-1" aria-label={label}>
      {Array.from({ length: 5 }, (_, i) => (
        <StarIcon key={i} className={i < rating ? "text-ambar-500" : "text-arena-700"} />
      ))}
    </div>
  );
}

export function ReviewsCarousel({ reviews: REVIEWS }: { reviews: ReviewItem[] }) {
  const { dict } = useSiteState();
  const d = dict.reviews;
  const listRef = useRef<HTMLUListElement>(null);
  const [pages, setPages] = useState(4);
  const [page, setPage] = useState(0);
  const [openReview, setOpenReview] = useState<ReviewItem | null>(null);
  const [paused, setPaused] = useState(false);

  // Page count depends on how many cards fit (1 / 2 / 4 per view).
  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    const measure = () => {
      const first = el.firstElementChild as HTMLElement | null;
      if (!first) return;
      const perView = Math.max(1, Math.round(el.clientWidth / first.offsetWidth));
      setPages(Math.ceil(REVIEWS.length / perView));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [REVIEWS.length]);

  const goTo = useCallback((p: number) => {
    const el = listRef.current;
    if (!el) return;
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
    el.scrollTo({ left: p * (el.clientWidth + gap), behavior: "smooth" });
    setPage(p);
  }, []);

  // Keep the indicator in sync with manual swipes.
  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    let t = 0;
    const onScroll = () => {
      window.clearTimeout(t);
      t = window.setTimeout(() => {
        const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
        setPage(Math.round(el.scrollLeft / (el.clientWidth + gap)));
      }, 120);
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (paused || openReview) return;
    const t = window.setTimeout(() => goTo((page + 1) % pages), PAGE_MS);
    return () => window.clearTimeout(t);
  }, [page, pages, paused, openReview, goTo]);

  const current = Math.min(page, pages - 1);

  return (
    <>
      <div
        className="w-full max-w-full min-w-0 overflow-hidden"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <ul
          ref={listRef}
          aria-label={d.list}
          aria-live="polite"
          className="mt-9 flex w-full max-w-full min-w-0 snap-x snap-mandatory [scrollbar-width:none] gap-5 overflow-x-auto lg:gap-6 [&::-webkit-scrollbar]:hidden"
        >
          {REVIEWS.map((r) => (
            <li
              key={r.name}
              className="w-full shrink-0 snap-start sm:w-[calc((100%-1.25rem)/2)] lg:w-[calc((100%-3*1.5rem)/4)]"
            >
              <div className="h-full min-w-0 rounded-card border border-arena-800 bg-arena-900 transition-[transform,border-color,box-shadow] duration-300 hover:border-arena-700">
                <button
                  type="button"
                  aria-label={d.read(r.name)}
                  onClick={() => setOpenReview(r)}
                  className="flex h-full w-full flex-col p-6 text-left"
                >
                  <div className="mb-4">
                    <Stars rating={r.rating} label={d.stars(r.rating)} />
                  </div>
                  <blockquote className="mb-6 line-clamp-5 min-h-[7.5em] text-base leading-normal break-words">
                    “{r.text}”
                  </blockquote>
                  <footer className="mt-auto">
                    <p className="min-w-0 text-sm text-arena-650">
                      <strong className="block truncate text-arena-100">{r.name}</strong>
                      {r.place}
                    </p>
                  </footer>
                </button>
              </div>
            </li>
          ))}
        </ul>
        <div className="mt-6 flex justify-center gap-2" role="tablist" aria-label={d.pages}>
          {Array.from({ length: pages }, (_, i) => (
            <button
              key={i}
              type="button"
              role="tab"
              aria-selected={i === current}
              aria-label={`${i + 1}/${pages}`}
              onClick={() => goTo(i)}
              className="-my-3 py-3"
            >
              <span className="block h-1.5 w-10 overflow-hidden rounded-pill bg-arena-800 hover:bg-arena-650">
                {i === current && (
                  <span
                    key={`fill-${current}-${paused}`}
                    className="block h-full rounded-pill bg-accent-light [animation:rellenar_linear_forwards]"
                    style={{ animationDuration: `${PAGE_MS}ms`, animationPlayState: paused ? "paused" : "running" }}
                  />
                )}
              </span>
            </button>
          ))}
        </div>
      </div>

      <Modal
        open={openReview !== null}
        onClose={() => setOpenReview(null)}
        labelledBy="resena-autor"
        className="flex animate-fade items-center justify-center bg-arena-950/90 p-4 backdrop-blur-sm md:p-8"
      >
        {openReview && (
          <div className="relative flex max-h-[86vh] w-full animate-pop flex-col overflow-hidden rounded-[16px] border border-arena-800 bg-arena-900 md:w-[560px]">
            <button
              type="button"
              aria-label={dict.close}
              onClick={() => setOpenReview(null)}
              className="absolute top-3 right-3 z-10 flex h-11 w-11 items-center justify-center rounded-pill bg-arena-950/70 text-arena-100 hover:bg-arena-950"
            >
              <CloseIcon />
            </button>
            <div className="min-h-0 overflow-y-auto p-6 md:p-8">
              <div className="mb-5 pr-12">
                <p className="min-w-0 text-sm text-arena-650">
                  <strong id="resena-autor" className="block truncate text-base text-arena-100">
                    {openReview.name}
                  </strong>
                  {openReview.place}
                </p>
              </div>
              <div className="mb-4">
                <Stars rating={openReview.rating} label={d.stars(openReview.rating)} />
              </div>
              <blockquote className="text-base break-words whitespace-pre-line md:text-lg">“{openReview.text}”</blockquote>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
