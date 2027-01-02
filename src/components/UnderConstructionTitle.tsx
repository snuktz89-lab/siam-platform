"use client";

import React from "react";
import { useSearchParams } from "next/navigation";

export function UnderConstructionTitle() {
  const searchParams = useSearchParams();
  const feature = searchParams.get("feature")?.trim();

  return (
    <div className="mt-2">
      {feature && (
        <span className="mb-2 inline-block rounded-[2px] border border-[#27272A] bg-[#09090B] px-2.5 py-1 text-xs font-semibold text-[#FAFAFA]">
          {feature}
        </span>
      )}
      <h1 className="text-2xl font-bold tracking-tight text-[#FAFAFA] sm:text-3xl">
        กำลังอยู่ระหว่างพัฒนา (Under Construction)
      </h1>
    </div>
  );
}
