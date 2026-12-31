"use client";

import React from "react";
import Link from "next/link";
import { Play, Trash2, ExternalLink, LogIn } from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import type { Game, LibraryEntry } from "@/types/game";

export default function LibraryPage() {
  const {
    catalogGames,
    library,
    libraryLoading,
    openWebGLDemo,
    removeGameFromLibrary,
    openAuthModal,
    user,
  } = useStore();

  const items: { entry: LibraryEntry; game: Game }[] = [];
  for (const entry of library) {
    const game = catalogGames.find(
      (g) => g.slug === entry.gameSlug || g.id === entry.gameId
    );
    if (!game) continue;
    items.push({ entry, game });
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
      {/* Compact Header */}
      <div className="flex flex-col justify-between gap-3 border-b border-[#27272A] pb-4 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-[#FAFAFA] sm:text-2xl">
              คลังเกม
            </h1>
            <span className="rounded-[2px] bg-[#121215] px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#A1A1AA]">
              {user ? "Supabase Synced" : "Local Browser"}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-[#A1A1AA]">
            {user
              ? `${user.displayName} · บันทึกไว้ทั้งหมด ${items.length} เกม`
              : `โหมดผู้เยี่ยมชม · บันทึกไว้ทั้งหมด ${items.length} เกม`}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {!user && (
            <button
              type="button"
              onClick={openAuthModal}
              className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#27272A] bg-[#121215] px-3 py-2 text-xs font-semibold text-[#FAFAFA] transition-colors hover:border-[#FF5A1F] hover:text-[#FF5A1F]"
            >
              <LogIn className="h-3.5 w-3.5 text-[#FF5A1F]" />
              <span>เข้าสู่ระบบเพื่อซิงก์คลังเกม</span>
            </button>
          )}
          <Link
            href="/"
            className="inline-flex items-center rounded-[2px] bg-[#121215] px-3.5 py-2 text-xs font-medium text-[#FAFAFA] transition-colors hover:bg-[#27272A]"
          >
            หาเกมเพิ่ม
          </Link>
        </div>
      </div>

      {/* Loading Skeleton */}
      {libraryLoading ? (
        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((idx) => (
            <div
              key={idx}
              className="aspect-[16/11] animate-pulse rounded-[2px] bg-[#121215]"
            />
          ))}
        </div>
      ) : items.length > 0 ? (
        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {items.map(({ entry, game }) => (
            <article
              key={entry.gameId}
              className="store-card flex flex-col overflow-hidden rounded-[2px] bg-[#121215]"
            >
              {/* 16:9 Art */}
              <div className="relative aspect-video w-full overflow-hidden bg-[#09090B]">
                <Link href={`/games/${game.slug}`}>
                  <img
                    src={game.coverImage}
                    alt={game.title}
                    className="h-full w-full object-cover transition-transform duration-300 hover:scale-[1.03]"
                  />
                </Link>

                {/* Status Tags */}
                <div className="absolute left-2 top-2 flex flex-wrap gap-1">
                  <span className="rounded-[2px] bg-[#09090B]/88 px-2 py-0.5 text-[10px] font-semibold text-[#FAFAFA]">
                    เล่นฟรีบนเว็บ
                  </span>
                  {game.hasInGamePurchases && (
                    <span className="rounded-[2px] bg-[#27272A]/90 px-2 py-0.5 text-[10px] font-medium text-[#D4D4D8]">
                      มีการซื้อขายในเกม
                    </span>
                  )}
                </div>
              </div>

              {/* Compact Info + Actions */}
              <div className="flex flex-1 flex-col justify-between p-3.5">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      href={`/games/${game.slug}`}
                      className="line-clamp-1 text-sm font-bold text-[#FAFAFA] hover:text-[#FF5A1F]"
                    >
                      {game.title}
                    </Link>
                    <Link
                      href={`/games/${game.slug}`}
                      aria-label={`เปิดหน้ารายละเอียด ${game.title}`}
                      className="text-[#71717A] hover:text-[#FAFAFA]"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                  <p className="mt-0.5 text-xs text-[#A1A1AA]">
                    {game.developer} · เพิ่มเมื่อ {entry.addedAt}
                  </p>
                </div>

                <div className="mt-3.5 flex items-center gap-2">
                  {game.openExternal &&
                  game.webglDemoUrl &&
                  /^https?:\/\//i.test(game.webglDemoUrl) ? (
                    <a
                      href={game.webglDemoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-[2px] bg-[#FF5A1F] px-3 py-2 text-xs font-bold text-[#09090B] transition-colors hover:bg-[#E04810]"
                    >
                      <Play className="h-3.5 w-3.5 fill-current" />
                      <span>เล่นเลย (WebGL)</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => openWebGLDemo(game)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-[2px] bg-[#FF5A1F] px-3 py-2 text-xs font-bold text-[#09090B] transition-colors hover:bg-[#E04810]"
                    >
                      <Play className="h-3.5 w-3.5 fill-current" />
                      <span>เล่นเลย (WebGL)</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => void removeGameFromLibrary(game)}
                    title="นำออกจากคลังเกม"
                    aria-label={`นำ ${game.title} ออกจากคลังเกม`}
                    className="inline-flex items-center justify-center rounded-[2px] bg-[#27272A] px-2.5 py-2 text-xs font-medium text-[#A1A1AA] transition-colors hover:bg-[#3F3F46] hover:text-rose-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="mt-6 rounded-[2px] bg-[#121215] px-6 py-12 text-center">
          <p className="text-sm font-semibold text-[#FAFAFA]">
            ยังไม่มีเกมในคลังของคุณ
          </p>
          <p className="mt-1 text-xs text-[#A1A1AA]">
            กด &ldquo;เพิ่มเข้าคลัง&rdquo; จากหน้าแรกเพื่อรวมเกมโปรดไว้เข้าเล่นได้ทันที
          </p>
          <Link
            href="/"
            className="mt-4 inline-block rounded-[2px] bg-[#FF5A1F] px-5 py-2 text-xs font-bold text-[#09090B] hover:bg-[#E04810]"
          >
            ไปหน้าแรก
          </Link>
        </div>
      )}
    </div>
  );
}
