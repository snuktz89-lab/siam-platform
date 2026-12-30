"use client";

import React from "react";
import { Coffee } from "lucide-react";
import { useStore } from "@/components/StoreProvider";

interface SupportCoffeeButtonProps {
  variant?: "footer" | "submit";
}

export function SupportCoffeeButton({
  variant = "footer",
}: SupportCoffeeButtonProps) {
  const { openSupportModal } = useStore();

  if (variant === "submit") {
    return (
      <button
        type="button"
        onClick={openSupportModal}
        className="inline-flex items-center justify-center gap-2 rounded-[2px] bg-[#27272A] px-4 py-2.5 text-sm font-semibold text-[#FAFAFA] transition-colors hover:bg-[#3F3F46]"
      >
        <Coffee className="h-4 w-4 text-[#D4AF37]" />
        <span>สนับสนุนค่ากาแฟ</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={openSupportModal}
      className="inline-flex items-center gap-1.5 rounded-[2px] bg-[#141416] px-2.5 py-1.5 text-xs font-medium text-[#FAFAFA] transition-colors hover:bg-[#27272A]"
    >
      <Coffee className="h-3.5 w-3.5 text-[#D4AF37]" />
      <span>สนับสนุนค่ากาแฟ</span>
    </button>
  );
}
