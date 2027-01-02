import React from "react";

export default function CommunityLoading() {
  return (
    <div className="mx-auto max-w-6xl px-4 pb-12 pt-6 sm:px-6 lg:px-8">
      {/* Header Banner Skeleton */}
      <div className="rounded-[2px] border border-[#27272A] border-l-2 border-l-[#F97316] bg-[#121215] p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="space-y-2.5">
            <div className="h-3 w-40 animate-pulse rounded-[2px] bg-[#27272A]" />
            <div className="h-7 w-72 max-w-full animate-pulse rounded-[2px] bg-[#27272A]" />
            <div className="h-4 w-96 max-w-full animate-pulse rounded-[2px] bg-[#1E1E24]" />
          </div>
          <div className="flex items-center gap-2">
            <div className="h-10 w-20 animate-pulse rounded-[2px] bg-[#1E1E24]" />
            <div className="h-10 w-32 animate-pulse rounded-[2px] bg-[#F97316]/30" />
          </div>
        </div>
      </div>

      {/* Filter Pills + Search Skeleton */}
      <div className="mt-5 flex flex-col gap-3 border-b border-[#27272A] pb-3.5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-1.5">
          {[76, 84, 118, 112, 68].map((w, idx) => (
            <div
              key={idx}
              style={{ width: `${w}px` }}
              className="h-8 animate-pulse rounded-[2px] bg-[#18181C]"
            />
          ))}
        </div>
        <div className="h-9 w-full animate-pulse rounded-[2px] bg-[#18181C] lg:w-72" />
      </div>

      {/* Thread List Skeleton */}
      <div className="mt-4 divide-y divide-[#27272A] overflow-hidden rounded-[2px] border border-[#27272A] bg-[#121215]">
        {[0, 1, 2, 3, 4].map((idx) => (
          <div
            key={idx}
            className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center sm:p-5"
          >
            <div className="min-w-0 flex-1 space-y-2.5">
              <div className="flex items-center gap-2">
                <div className="h-4 w-20 animate-pulse rounded-[2px] bg-[#27272A]" />
                <div className="h-3.5 w-24 animate-pulse rounded-[2px] bg-[#1E1E24]" />
              </div>
              <div className="h-5 w-3/4 animate-pulse rounded-[2px] bg-[#27272A]" />
              <div className="flex items-center gap-2 pt-0.5">
                <div className="h-5 w-5 animate-pulse rounded-[2px] bg-[#27272A]" />
                <div className="h-3.5 w-28 animate-pulse rounded-[2px] bg-[#1E1E24]" />
              </div>
            </div>
            <div className="h-8 w-24 shrink-0 animate-pulse rounded-[2px] bg-[#18181C]" />
          </div>
        ))}
      </div>
    </div>
  );
}
