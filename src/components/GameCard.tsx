"use client";

import React from "react";
import Link from "next/link";
import { Play, Monitor, Globe, CheckCircle2, Star } from "lucide-react";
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
    <article className="gold-glow-hover group relative flex flex-col overflow-hidden rounded-xl border border-[#232A38] bg-[#141821]">
      {/* 16:9 Key Art Container */}
      <div className="relative aspect-video w-full overflow-hidden bg-[#0B0D12]">
        <Link href={`/games/${game.slug}`} className="block h-full w-full">
          <img
            src={game.coverImage}
            alt={`${game.title} — ${game.thaiTitle}`}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.05]"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#141821] via-transparent to-black/25 opacity-90" />
        </Link>

        {/* Top-left Badges */}
        <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-1.5">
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
            className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-lg border border-[#D4AF37]/60 bg-[#0B0D12]/90 px-2.5 py-1.5 text-xs font-semibold text-[#D4AF37] opacity-0 shadow-lg backdrop-blur-md transition-all duration-200 hover:bg-[#D4AF37] hover:text-[#0B0D12] group-hover:opacity-100 focus:opacity-100"
          >
            <Play className="h-3 w-3 fill-current" />
            <span>เล่น Demo</span>
          </button>
        )}
      </div>

      {/* Card Content */}
      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <div className="flex items-start justify-between gap-2">
            <Link
              href={`/games/${game.slug}`}
              className="line-clamp-1 text-base font-semibold tracking-tight text-[#F8FAFC] transition-colors group-hover:text-[#D4AF37]"
            >
              {game.title}
            </Link>
            <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-[#D4AF37]">
              <Star className="h-3.5 w-3.5 fill-[#D4AF37]" />
              {game.rating.toFixed(1)}
            </span>
          </div>

          <p className="mt-0.5 line-clamp-1 text-xs text-[#94A3B8]">
            {game.thaiTitle} • {game.developer}
          </p>

          <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-[#94A3B8]/90">
            {game.tagline}
          </p>
        </div>

        {/* Footer: Platforms + Price */}
        <div className="mt-4 flex items-center justify-between border-t border-[#232A38]/80 pt-3">
          <div className="flex items-center gap-2 text-xs text-[#94A3B8]">
            {game.platforms.includes("Windows") && (
              <span
                title="รองรับ Windows"
                className="inline-flex items-center gap-1 rounded bg-[#0B0D12] px-1.5 py-0.5 text-[11px]"
              >
                <Monitor className="h-3 w-3" />
                Win
              </span>
            )}
            {game.platforms.includes("WebGL") && (
              <span
                title="เล่นผ่าน WebGL บนเบราว์เซอร์"
                className="inline-flex items-center gap-1 rounded bg-[#0B0D12] px-1.5 py-0.5 text-[11px] text-emerald-300"
              >
                <Globe className="h-3 w-3" />
                WebGL
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {owned ? (
              <Link
                href="/library"
                className="inline-flex items-center gap-1 rounded-md border border-emerald-500/35 bg-emerald-500/10 px-2 py-1 text-xs font-semibold text-emerald-300 transition-colors hover:bg-emerald-500/20"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                ในคลังแล้ว
              </Link>
            ) : (
              <div className="flex items-center gap-1.5">
                {discountPercent && (
                  <span className="rounded bg-[#D4AF37]/20 px-1.5 py-0.5 text-[11px] font-bold text-[#D4AF37]">
                    -{discountPercent}%
                  </span>
                )}
                {game.originalPriceTHB && (
                  <span className="text-xs text-[#94A3B8] line-through">
                    {formatPriceTHB(game.originalPriceTHB)}
                  </span>
                )}
                <span
                  className={`text-sm font-bold ${
                    game.priceTHB === 0 ? "text-emerald-400" : "text-[#F8FAFC]"
                  }`}
                >
                  {formatPriceTHB(game.priceTHB)}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
