"use client";

import React from "react";
import Link from "next/link";
import { Play, Monitor, Globe, Check } from "lucide-react";
import { formatPriceTHB } from "@/data/mockGames";
import { GameBadgePill } from "@/components/GameBadgePill";
import { useStore } from "@/components/StoreProvider";
import type { Game } from "@/types/game";

interface GameCardProps {
  game: Game;
}

export function GameCard({ game }: GameCardProps) {
  const { isOwned, openWebGLDemo } = useStore();
  const owned = isOwned(game.id);
  const discountPercent =
    game.originalPriceTHB && game.originalPriceTHB > game.priceTHB
      ? Math.round(
          ((game.originalPriceTHB - game.priceTHB) / game.originalPriceTHB) * 100
        )
      : null;

  return (
    <article className="store-card group relative flex flex-col overflow-hidden rounded-[2px] bg-[#141416]">
      {/* 16:9 Art-First Cover Container */}
      <div className="relative aspect-video w-full overflow-hidden bg-[#09090B]">
        <Link href={`/games/${game.slug}`} className="block h-full w-full">
          <img
            src={game.coverImage}
            alt={`${game.title} — ${game.thaiTitle}`}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#141416]/80 via-transparent to-transparent" />
        </Link>

        {/* Top-left Crisp Badges */}
        <div className="pointer-events-none absolute left-2 top-2 flex flex-wrap gap-1">
          {game.badges.slice(0, 3).map((badge) => (
            <GameBadgePill key={badge} badge={badge} size="sm" />
          ))}
        </div>

        {/* Hover Quick-Play WebGL Button */}
        {game.hasWebGLDemo && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              openWebGLDemo(game);
            }}
            className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-[2px] bg-[#D4AF37] px-2.5 py-1 text-[11px] font-bold text-[#09090B] opacity-0 transition-opacity duration-150 hover:bg-[#E5C158] group-hover:opacity-100 focus:opacity-100"
          >
            <Play className="h-3 w-3 fill-current" />
            <span>เล่น Demo</span>
          </button>
        )}
      </div>

      {/* Compact Storefront Metadata */}
      <div className="flex flex-1 flex-col justify-between p-3">
        <div>
          <Link
            href={`/games/${game.slug}`}
            className="line-clamp-1 text-[15px] font-semibold tracking-tight text-[#FAFAFA] transition-colors group-hover:text-[#D4AF37]"
          >
            {game.title}
          </Link>
          <p className="mt-0.5 line-clamp-1 text-xs text-[#A1A1AA]">
            {game.developer} · {game.thaiTitle}
          </p>
        </div>

        {/* Footer: Platform Icons + Price */}
        <div className="mt-3 flex items-center justify-between border-t border-[#27272A]/70 pt-2.5">
          <div className="flex items-center gap-2 text-[#A1A1AA]">
            {game.platforms.includes("Windows") && (
              <span title="Windows" className="inline-flex items-center gap-1 text-[11px]">
                <Monitor className="h-3 w-3" />
                Win
              </span>
            )}
            {game.platforms.includes("WebGL") && (
              <span title="WebGL" className="inline-flex items-center gap-1 text-[11px]">
                <Globe className="h-3 w-3" />
                WebGL
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            {owned ? (
              <Link
                href="/library"
                className="inline-flex items-center gap-1 rounded-[2px] bg-[#27272A] px-2 py-0.5 text-[11px] font-medium text-[#FAFAFA] hover:bg-[#3F3F46]"
              >
                <Check className="h-3 w-3 text-[#D4AF37]" />
                ในคลังแล้ว
              </Link>
            ) : (
              <>
                {discountPercent && (
                  <span className="rounded-[2px] bg-[#D4AF37] px-1.5 py-0.5 text-[11px] font-bold text-[#09090B]">
                    -{discountPercent}%
                  </span>
                )}
                {game.originalPriceTHB && (
                  <span className="text-xs text-[#71717A] line-through">
                    {formatPriceTHB(game.originalPriceTHB)}
                  </span>
                )}
                <span
                  className={`text-sm font-bold tabular-nums ${
                    game.priceTHB === 0 ? "text-[#FAFAFA]" : "text-[#D4AF37]"
                  }`}
                >
                  {formatPriceTHB(game.priceTHB)}
                </span>
              </>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
