"use client";

import React, { useEffect, useRef, useState } from "react";
import { Newspaper } from "lucide-react";

interface NewsImageProps {
  src: string | null | undefined;
  alt: string;
  sourceName: string;
  size?: "card" | "hero";
  loading?: "lazy" | "eager";
  className?: string;
}

export function NewsImage({
  src,
  alt,
  sourceName,
  size = "card",
  loading = "lazy",
  className = "h-full w-full object-cover",
}: NewsImageProps) {
  const cleanSrc = src?.trim() || null;
  const [failed, setFailed] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);

  // Reset failure state if src changes
  useEffect(() => {
    setFailed(false);
  }, [cleanSrc]);

  // Catch images that already failed during SSR before React hydration
  useEffect(() => {
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth === 0) {
      setFailed(true);
    }
  }, [cleanSrc]);

  if (!cleanSrc || failed) {
    return (
      <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#18181C] via-[#121215] to-[#09090B] p-5 text-center select-none">
        {/* Subtle industrial orange accent line */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#F97316]/80 to-transparent" />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #FAFAFA 1px, transparent 1px), linear-gradient(to bottom, #FAFAFA 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
        />

        <div className="relative flex flex-col items-center">
          <div
            className={`flex items-center justify-center rounded-[2px] border border-[#F97316]/40 bg-[#09090B]/90 ${
              size === "hero" ? "h-14 w-14" : "h-10 w-10"
            }`}
          >
            <img
              src="/images/siam-mark.png"
              alt=""
              aria-hidden="true"
              className={size === "hero" ? "h-7 w-7 object-contain" : "h-5 w-5 object-contain"}
            />
          </div>

          <div className="mt-2.5 flex items-center gap-1.5">
            <Newspaper
              className={
                size === "hero"
                  ? "h-3.5 w-3.5 text-[#F97316]"
                  : "h-3 w-3 text-[#F97316]"
              }
            />
            <span
              className={`font-extrabold uppercase tracking-[0.22em] text-[#F97316] ${
                size === "hero" ? "text-xs" : "text-[10px]"
              }`}
            >
              SIAM NEWS
            </span>
          </div>

          <span
            className={`mt-1 rounded-[2px] border border-[#27272A] bg-[#09090B]/80 px-2 py-0.5 font-semibold text-[#A1A1AA] ${
              size === "hero" ? "text-[11px]" : "text-[10px]"
            }`}
          >
            {sourceName}
          </span>
        </div>
      </div>
    );
  }

  return (
    <img
      ref={imgRef}
      src={cleanSrc}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
