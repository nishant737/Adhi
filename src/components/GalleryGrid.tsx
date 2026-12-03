"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import type { Photo } from "@/data/gallery";
import { startScroll, stopScroll } from "./SmoothScroll";

// Photo grid; tapping a photo opens it full size, with next / previous and Escape to close
export default function GalleryGrid({ photos }: { photos: Photo[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const isOpen = open !== null;
  const count = photos.length;
  const step = (by: number) => setOpen((i) => (i === null ? i : (i + by + count) % count));

  // While the viewer is open: page doesn't scroll; Escape closes, arrow keys move between photos
  useEffect(() => {
    if (!isOpen) return;
    stopScroll();
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      const by = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (by) setOpen((i) => (i === null ? i : (i + by + count) % count));
    };
    window.addEventListener("keydown", onKey);
    return () => {
      startScroll();
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen, count]);

  const current = open === null ? null : photos[open];

  return (
    <>
      <ul className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-3">
        {photos.map((photo, i) => (
          <li key={photo.src}>
            <button
              type="button"
              onClick={() => setOpen(i)}
              className="group relative block aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[#eef2fa] text-left sm:rounded-3xl"
            >
              <Image
                src={photo.src}
                alt={photo.caption}
                fill
                sizes="(min-width: 1024px) 33vw, 50vw"
                className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
              />
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0b1a33]/80 to-transparent px-3 pb-2.5 pt-8 text-[0.78rem] font-medium text-white sm:px-4 sm:pb-3.5 sm:text-sm">
                {photo.caption}
              </span>
            </button>
          </li>
        ))}
      </ul>

      {current && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={current.caption}
          data-lenis-prevent
          onClick={() => setOpen(null)}
          className="animate-fade-in fixed inset-0 z-[60] flex flex-col items-center justify-center bg-[#0b1a33]/90 p-4 backdrop-blur-sm sm:p-10"
        >
          <div onClick={(e) => e.stopPropagation()} className="relative h-[70svh] w-full max-w-5xl sm:h-[78svh]">
            <Image src={current.src} alt={current.caption} fill sizes="100vw" className="object-contain" />
          </div>
          <p className="mt-4 text-center text-sm text-white/85">
            {current.caption} <span className="text-white/45">· {(open ?? 0) + 1} / {photos.length}</span>
          </p>

          <button type="button" aria-label="Close" onClick={() => setOpen(null)} className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#0d2142] shadow-lg sm:right-6 sm:top-6">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
          {photos.length > 1 &&
            [-1, 1].map((by) => (
              <button
                key={by}
                type="button"
                aria-label={by < 0 ? "Previous photo" : "Next photo"}
                onClick={(e) => {
                  e.stopPropagation();
                  step(by);
                }}
                className={`absolute top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition-colors hover:bg-white/30 ${by < 0 ? "left-3 sm:left-6" : "right-3 sm:right-6"}`}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d={by < 0 ? "M15 6l-6 6 6 6" : "M9 6l6 6-6 6"} />
                </svg>
              </button>
            ))}
        </div>
      )}
    </>
  );
}
