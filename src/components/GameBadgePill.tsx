import type { GameBadge } from "@/types/game";

interface GameBadgePillProps {
  badge: GameBadge;
  size?: "sm" | "md";
}

export function GameBadgePill({ badge, size = "sm" }: GameBadgePillProps) {
  const sizeClass =
    size === "sm"
      ? "px-1.5 py-0.5 text-[10px] leading-none"
      : "px-2 py-1 text-[11px] leading-none";

  switch (badge) {
    case "NEW":
      return (
        <span
          className={`inline-flex items-center rounded-[2px] bg-[#F97316] font-bold uppercase tracking-wider text-[#09090B] ${sizeClass}`}
        >
          NEW
        </span>
      );
    case "THAI DEV":
      return (
        <span
          className={`inline-flex items-center rounded-[2px] bg-[#09090B]/90 font-semibold uppercase tracking-wider text-[#F97316] ${sizeClass}`}
        >
          THAI DEV
        </span>
      );
    case "WebGL":
      return (
        <span
          className={`inline-flex items-center rounded-[2px] bg-[#09090B]/90 font-semibold uppercase tracking-wider text-[#FAFAFA] ${sizeClass}`}
        >
          WEBGL
        </span>
      );
    case "AI-ASSISTED":
      return (
        <span
          className={`inline-flex items-center rounded-[2px] border border-[#F97316]/35 bg-[#09090B]/90 font-semibold uppercase tracking-wider text-[#FDBA74] ${sizeClass}`}
        >
          AI-ASSISTED
        </span>
      );
    case "IN DEVELOPMENT":
      return (
        <span
          className={`inline-flex items-center rounded-[2px] border border-[#F97316]/50 bg-[#F97316]/15 font-bold uppercase tracking-wider text-[#F97316] ${sizeClass}`}
        >
          IN DEVELOPMENT
        </span>
      );
    case "EARLY ACCESS":
      return (
        <span
          className={`inline-flex items-center rounded-[2px] bg-[#27272A]/95 font-semibold uppercase tracking-wider text-[#FAFAFA] ${sizeClass}`}
        >
          EARLY ACCESS
        </span>
      );
  }
}
