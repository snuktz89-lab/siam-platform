import React from "react";

export default function CommunityThreadLoading() {
  return (
    <div className="mx-auto max-w-4xl px-4 pb-14 pt-6 sm:px-6 lg:px-8">
      <div className="h-4 w-32 animate-pulse rounded-[2px] bg-[#27272A]" />

      {/* Main Post Skeleton */}
      <div className="mt-4 rounded-[2px] border border-[#27272A] border-t-2 border-t-[#F97316] bg-[#121215] p-5 sm:p-7">
        <div className="flex items-center gap-2">
          <div className="h-5 w-24 animate-pulse rounded-[2px] bg-[#27272A]" />
          <div className="h-4 w-28 animate-pulse rounded-[2px] bg-[#1E1E24]" />
        </div>

        <div className="mt-3.5 h-7 w-4/5 animate-pulse rounded-[2px] bg-[#27272A]" />

        <div className="mt-4 flex items-center gap-2.5 border-y border-[#27272A] py-3">
          <div className="h-8 w-8 animate-pulse rounded-[2px] bg-[#27272A]" />
          <div className="space-y-1.5">
            <div className="h-3.5 w-32 animate-pulse rounded-[2px] bg-[#27272A]" />
            <div className="h-3 w-20 animate-pulse rounded-[2px] bg-[#1E1E24]" />
          </div>
        </div>

        <div className="mt-5 space-y-2.5">
          <div className="h-4 w-full animate-pulse rounded-[2px] bg-[#1E1E24]" />
          <div className="h-4 w-11/12 animate-pulse rounded-[2px] bg-[#1E1E24]" />
          <div className="h-4 w-3/4 animate-pulse rounded-[2px] bg-[#1E1E24]" />
        </div>
      </div>

      {/* Comments Section Skeleton */}
      <div className="mt-6 rounded-[2px] border border-[#27272A] bg-[#121215] p-5 sm:p-6">
        <div className="h-5 w-36 animate-pulse rounded-[2px] bg-[#27272A]" />
        <div className="mt-4 space-y-4">
          {[0, 1].map((idx) => (
            <div key={idx} className="space-y-2 border-t border-[#27272A] pt-4">
              <div className="flex items-center gap-2.5">
                <div className="h-7 w-7 animate-pulse rounded-[2px] bg-[#27272A]" />
                <div className="h-3.5 w-28 animate-pulse rounded-[2px] bg-[#27272A]" />
              </div>
              <div className="ml-9 h-4 w-5/6 animate-pulse rounded-[2px] bg-[#1E1E24]" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
