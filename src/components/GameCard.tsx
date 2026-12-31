"use client";

import React from "react";
import Link from "next/link";
import { Play, Plus, Check, ExternalLink } from "lucide-react";
import { GameBadgePill } from "@/components/GameBadgePill";
import { useStore } from "@/components/StoreProvider";
import type { Game } from "@/types/game";

interface GameCardProps {
  game: Game;
}

export function GameCard({ game }: GameCardProps) {
  const { isOwned, openWebGLDemo, addGameToLibrary } = useStore();
  const owned = isOwned(game.id);
  const directExternalUrl =
    game.openExternal &&
    game.webglDemoUrl &&
    /^https?:\/\//i.test(game.webglDemoUrl)
      ? game.webglDemoUrl
      : null;

  return (
    <article className="store-card group relative flex flex-col overflow-hidden rounded-[2px] bg-[#121215]">
      {/* 16:9 Art-First Cover Container */}
      <div className="relative aspect-video w-full overflow-hidden bg-[#09090B]">
        <Link href={`/games/${game.slug}`} className="block h-full w-full">
          <img
            src={game.coverImage}
            alt={`${game.title} — ${game.thaiTitle}`}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#121215]/80 via-transparent to-transparent" />
        </Link>

        {/* Top-left Badges */}
        <div className="pointer-events-none absolute left-2 top-2 flex flex-wrap gap-1">
          {game.badges.slice(0, 3).map((badge) => (
            <GameBadgePill key={badge} badge={badge} size="sm" />
          ))}
        </div>

        {/* Hover Quick-Play Overlay */}
        {directExternalUrl ? (
          <a
            href={directExternalUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-[2px] bg-[#FF5A1F] px-2.5 py-1 text-[11px] font-bold text-[#09090B] opacity-0 transition-opacity duration-150 hover:bg-[#E04810] group-hover:opacity-100 focus:opacity-100"
          >
            <Play className="h-3 w-3 fill-current" />
            <span>เล่นเลย (WebGL)</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        ) : (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              openWebGLDemo(game);
            }}
            className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-[2px] bg-[#FF5A1F] px-2.5 py-1 text-[11px] font-bold text-[#09090B] opacity-0 transition-opacity duration-150 hover:bg-[#E04810] group-hover:opacity-100 focus:opacity-100"
          >
            <Play className="h-3 w-3 fill-current" />
            <span>เล่นเลย (WebGL)</span>
          </button>
        )}
      </div>

      {/* Compact Portal Metadata */}
      <div className="flex flex-1 flex-col justify-between p-3">
        <div>
          <Link
            href={`/games/${game.slug}`}
            className="line-clamp-1 text-[15px] font-semibold tracking-tight text-[#FAFAFA] transition-colors group-hover:text-[#FF5A1F]"
          >
            {game.title}
          </Link>
          <p className="mt-0.5 line-clamp-1 text-xs text-[#A1A1AA]">
            {game.developer} · {game.thaiTitle}
          </p>

          {/* Clear F2P & In-Game Purchases Tags */}
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
            <span className="rounded-[2px] bg-[#09090B] px-1.5 py-0.5 text-[10px] font-semibold text-[#FAFAFA]">
              เล่นฟรีบนเว็บ
            </span>
            {game.hasInGamePurchases && (
              <span className="rounded-[2px] bg-[#27272A]/80 px-1.5 py-0.5 text-[10px] font-medium text-[#A1A1AA]">
                มีการซื้อขายในเกม
              </span>
            )}
          </div>
        </div>

        {/* Action Row: Primary Play + Secondary Add to Library */}
        <div className="mt-3 flex items-center gap-1.5 border-t border-[#27272A]/70 pt-2.5">
          {directExternalUrl ? (
            <a
              href={directExternalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex flex-1 items-center justify-center gap-1 rounded-[2px] bg-[#FF5A1F] px-2.5 py-1.5 text-xs font-bold text-[#09090B] transition-colors hover:bg-[#E04810]"
            >
              <Play className="h-3 w-3 fill-current" />
              <span>เล่นเลย</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          ) : (
            <button
              type="button"
              onClick={() => openWebGLDemo(game)}
              className="inline-flex flex-1 items-center justify-center gap-1 rounded-[2px] bg-[#FF5A1F] px-2.5 py-1.5 text-xs font-bold text-[#09090B] transition-colors hover:bg-[#E04810]"
            >
              <Play className="h-3 w-3 fill-current" />
              <span>เล่นเลย</span>
            </button>
          )}

          {owned ? (
            <Link
              href="/library"
              className="inline-flex items-center justify-center gap-1 rounded-[2px] bg-[#27272A] px-2.5 py-1.5 text-[11px] font-medium text-[#FAFAFA] transition-colors hover:bg-[#3F3F46]"
            >
              <Check className="h-3 w-3 text-[#FF5A1F]" />
              <span>ในคลังแล้ว</span>
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => void addGameToLibrary(game)}
              className="inline-flex items-center justify-center gap-1 rounded-[2px] bg-[#27272A] px-2.5 py-1.5 text-[11px] font-medium text-[#FAFAFA] transition-colors hover:bg-[#3F3F46]"
            >
              <Plus className="h-3 w-3 text-[#FF5A1F]" />
              <span>เพิ่มเข้าคลัง</span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
