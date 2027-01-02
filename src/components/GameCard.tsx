"use client";

import React from "react";
import Link from "next/link";
import { Play, Plus, Check, ExternalLink, Bookmark } from "lucide-react";
import { GameBadgePill } from "@/components/GameBadgePill";
import { useStore } from "@/components/StoreProvider";
import type { Game } from "@/types/game";

interface GameCardProps {
  game: Game;
  variant?: "playable" | "in-development";
}

export function GameCard({ game, variant }: GameCardProps) {
  const {
    isOwned,
    openWebGLDemo,
    addGameToLibrary,
    isWishlisted,
    toggleWishlist,
  } = useStore();
  const owned = isOwned(game.id);
  const wishlisted = isWishlisted(game.slug) || isWishlisted(game.id);
  const isInDev =
    variant === "in-development" ||
    Boolean(game.isInDevelopment) ||
    game.badges.includes("IN DEVELOPMENT");

  const hasPlayableUrl =
    Boolean(game.hasWebGLDemo) &&
    Boolean(game.webglDemoUrl) &&
    /^https?:\/\//i.test(game.webglDemoUrl ?? "");

  const directExternalUrl =
    game.openExternal && hasPlayableUrl ? game.webglDemoUrl! : null;

  return (
    <article className="store-card group relative flex flex-col overflow-hidden rounded-[2px] border border-[#27272A]/80 bg-[#121215] transition-colors hover:border-[#F97316]/50">
      {/* 16:9 Art-First Cover Container */}
      <div className="relative aspect-video w-full overflow-hidden bg-[#09090B]">
        <Link href={`/games/${game.slug}`} className="block h-full w-full">
          <img
            src={game.coverImage}
            alt={`${game.title} — ${game.thaiTitle}`}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#121215]/85 via-transparent to-transparent" />
        </Link>

        {/* Top-left Badges */}
        <div className="pointer-events-none absolute left-2 top-2 flex flex-wrap gap-1">
          {isInDev && !game.badges.includes("IN DEVELOPMENT") && (
            <GameBadgePill badge="IN DEVELOPMENT" size="sm" />
          )}
          {game.badges.slice(0, 3).map((badge) => (
            <GameBadgePill key={badge} badge={badge} size="sm" />
          ))}
        </div>

        {/* Hover Quick-Action Overlay */}
        {isInDev ? (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggleWishlist(game);
            }}
            className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-[2px] bg-[#F97316] px-2.5 py-1 text-[11px] font-bold text-[#09090B] opacity-0 transition-opacity duration-150 hover:bg-[#EA580C] group-hover:opacity-100 focus:opacity-100"
          >
            <Bookmark
              className={`h-3 w-3 ${wishlisted ? "fill-current" : ""}`}
            />
            <span>{wishlisted ? "อยู่ใน Wishlist" : "เพิ่มเข้า Wishlist"}</span>
          </button>
        ) : directExternalUrl ? (
          <a
            href={directExternalUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-[2px] bg-[#F97316] px-2.5 py-1 text-[11px] font-bold text-[#09090B] opacity-0 transition-opacity duration-150 hover:bg-[#EA580C] group-hover:opacity-100 focus:opacity-100"
          >
            <Play className="h-3 w-3 fill-current" />
            <span>เล่นเลย</span>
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
            className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-[2px] bg-[#F97316] px-2.5 py-1 text-[11px] font-bold text-[#09090B] opacity-0 transition-opacity duration-150 hover:bg-[#EA580C] group-hover:opacity-100 focus:opacity-100"
          >
            <Play className="h-3 w-3 fill-current" />
            <span>เล่นเลย</span>
          </button>
        )}
      </div>

      {/* Compact Storefront Metadata */}
      <div className="flex flex-1 flex-col justify-between p-3.5">
        <div>
          <Link
            href={`/games/${game.slug}`}
            className="line-clamp-1 text-[15px] font-bold tracking-tight text-[#FAFAFA] transition-colors group-hover:text-[#F97316]"
          >
            {game.title}
          </Link>
          <p className="mt-0.5 line-clamp-1 text-xs text-[#A1A1AA]">
            {game.developer}
            {game.thaiTitle && game.thaiTitle !== game.title
              ? ` · ${game.thaiTitle}`
              : ""}
          </p>

          {isInDev && (
            <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#A1A1AA]">
              {game.tagline}
            </p>
          )}

          {/* Status Tags */}
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
            {isInDev ? (
              <span className="rounded-[2px] border border-[#F97316]/40 bg-[#F97316]/10 px-1.5 py-0.5 text-[10px] font-semibold text-[#F97316]">
                กำลังพัฒนา · เร็วๆ นี้
              </span>
            ) : (
              <span className="rounded-[2px] bg-[#09090B] px-1.5 py-0.5 text-[10px] font-semibold text-[#FAFAFA]">
                เล่นฟรีบนเว็บ
              </span>
            )}
            {game.isAIAssisted && (
              <span className="rounded-[2px] bg-[#27272A]/85 px-1.5 py-0.5 text-[10px] font-medium text-[#FDBA74]">
                เกม AI
              </span>
            )}
            {game.hasInGamePurchases && (
              <span className="rounded-[2px] bg-[#27272A]/80 px-1.5 py-0.5 text-[10px] font-medium text-[#A1A1AA]">
                มีการซื้อขายในเกม
              </span>
            )}
          </div>
        </div>

        {/* Action Row */}
        {isInDev ? (
          <div className="mt-3.5 flex items-center gap-1.5 border-t border-[#27272A]/70 pt-2.5">
            <button
              type="button"
              onClick={() => toggleWishlist(game)}
              className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-[2px] px-2.5 py-1.5 text-xs font-bold transition-colors ${
                wishlisted
                  ? "bg-[#27272A] text-[#F97316] hover:bg-[#3F3F46]"
                  : "bg-[#F97316] text-[#09090B] hover:bg-[#EA580C]"
              }`}
            >
              <Bookmark
                className={`h-3.5 w-3.5 ${wishlisted ? "fill-current" : ""}`}
              />
              <span>{wishlisted ? "อยู่ใน Wishlist แล้ว" : "เพิ่มเข้า Wishlist"}</span>
            </button>

            {hasPlayableUrl ? (
              directExternalUrl ? (
                <a
                  href={directExternalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1 rounded-[2px] bg-[#27272A] px-2.5 py-1.5 text-[11px] font-medium text-[#FAFAFA] transition-colors hover:bg-[#3F3F46]"
                >
                  <Play className="h-3 w-3 fill-current text-[#F97316]" />
                  <span>ทดสอบ</span>
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => openWebGLDemo(game)}
                  className="inline-flex items-center justify-center gap-1 rounded-[2px] bg-[#27272A] px-2.5 py-1.5 text-[11px] font-medium text-[#FAFAFA] transition-colors hover:bg-[#3F3F46]"
                >
                  <Play className="h-3 w-3 fill-current text-[#F97316]" />
                  <span>ทดสอบ</span>
                </button>
              )
            ) : (
              <Link
                href={`/games/${game.slug}`}
                className="inline-flex items-center justify-center rounded-[2px] bg-[#27272A] px-2.5 py-1.5 text-[11px] font-medium text-[#FAFAFA] transition-colors hover:bg-[#3F3F46]"
              >
                รายละเอียด
              </Link>
            )}
          </div>
        ) : (
          <div className="mt-3 flex items-center gap-1.5 border-t border-[#27272A]/70 pt-2.5">
            {directExternalUrl ? (
              <a
                href={directExternalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-1 rounded-[2px] bg-[#F97316] px-2.5 py-1.5 text-xs font-bold text-[#09090B] transition-colors hover:bg-[#EA580C]"
              >
                <Play className="h-3 w-3 fill-current" />
                <span>เล่นเลย</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            ) : (
              <button
                type="button"
                onClick={() => openWebGLDemo(game)}
                className="inline-flex flex-1 items-center justify-center gap-1 rounded-[2px] bg-[#F97316] px-2.5 py-1.5 text-xs font-bold text-[#09090B] transition-colors hover:bg-[#EA580C]"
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
                <Check className="h-3 w-3 text-[#F97316]" />
                <span>ในคลังแล้ว</span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => void addGameToLibrary(game)}
                className="inline-flex items-center justify-center gap-1 rounded-[2px] bg-[#27272A] px-2.5 py-1.5 text-[11px] font-medium text-[#FAFAFA] transition-colors hover:bg-[#3F3F46]"
              >
                <Plus className="h-3 w-3 text-[#F97316]" />
                <span>เพิ่มเข้าคลัง</span>
              </button>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
