import { Sparkles, Globe, Flame, Award } from "lucide-react";
import type { GameBadge } from "@/types/game";

interface GameBadgePillProps {
  badge: GameBadge;
  size?: "sm" | "md";
}

export function GameBadgePill({ badge, size = "sm" }: GameBadgePillProps) {
  const sizeClass =
    size === "sm" ? "px-2 py-0.5 text-[10px] gap-1" : "px-2.5 py-1 text-xs gap-1.5";

  switch (badge) {
    case "THAI DEV":
      return (
        <span
          className={`inline-flex items-center rounded-md border border-[#D4AF37]/45 bg-[#0B0D12]/85 font-semibold tracking-wider text-[#E5C158] backdrop-blur-md ${sizeClass}`}
        >
          <Award className="h-3 w-3 shrink-0 text-[#D4AF37]" />
          THAI DEV
        </span>
      );
    case "WebGL":
      return (
        <span
          className={`inline-flex items-center rounded-md border border-emerald-400/40 bg-[#0B0D12]/85 font-semibold tracking-wider text-emerald-300 backdrop-blur-md ${sizeClass}`}
        >
          <Globe className="h-3 w-3 shrink-0 text-emerald-400" />
          WebGL
        </span>
      );
    case "NEW":
      return (
        <span
          className={`inline-flex items-center rounded-md border border-[#D4AF37] bg-[#D4AF37] font-bold tracking-wider text-[#0B0D12] ${sizeClass}`}
        >
          <Flame className="h-3 w-3 shrink-0" />
          NEW
        </span>
      );
    case "AI-ASSISTED":
      return (
        <span
          className={`inline-flex items-center rounded-md border border-sky-400/35 bg-[#0B0D12]/85 font-semibold tracking-wider text-sky-300 backdrop-blur-md ${sizeClass}`}
        >
          <Sparkles className="h-3 w-3 shrink-0 text-sky-400" />
          AI-ASSISTED
        </span>
      );
    case "EARLY ACCESS":
      return (
        <span
          className={`inline-flex items-center rounded-md border border-amber-400/40 bg-[#0B0D12]/85 font-semibold tracking-wider text-amber-300 backdrop-blur-md ${sizeClass}`}
        >
          EARLY ACCESS
        </span>
      );
  }
}
