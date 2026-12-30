"use client";

import React from "react";
import Link from "next/link";
import { Download, Globe, Check, Clock, ExternalLink } from "lucide-react";
import { getGameById } from "@/data/mockGames";
import { useStore } from "@/components/StoreProvider";

export default function LibraryPage() {
  const { library, openWebGLDemo, showToast, user } = useStore();

  const items = library
    .map((entry) => {
      const game = getGameById(entry.gameId);
      return game ? { entry, game } : null;
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  const handleDownloadInstaller = (title: string, fileSize: string) => {
    showToast(`กำลังเตรียมไฟล์ตัวติดตั้ง "${title}" (${fileSize})`);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
      {/* Compact Header */}
      <div className="flex flex-col justify-between gap-3 border-b border-[#27272A] pb-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#FAFAFA] sm:text-2xl">
            คลังเกม
          </h1>
          <p className="mt-0.5 text-xs text-[#A1A1AA]">
            {user.isLoggedIn ? user.displayName : "โหมดผู้เยี่ยมชม"} · ทั้งหมด{" "}
            <strong className="font-semibold text-[#FAFAFA]">{items.length}</strong> เกม
          </p>
        </div>

        <Link
          href="/"
          className="inline-flex items-center self-start rounded-[2px] bg-[#121215] px-3.5 py-2 text-xs font-medium text-[#FAFAFA] transition-colors hover:bg-[#27272A] sm:self-auto"
        >
          สำรวจเกมเพิ่ม
        </Link>
      </div>

      {/* Library Grid */}
      {items.length > 0 ? (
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

                {/* Minimal Status Tag */}
                <div className="absolute left-2 top-2">
                  {entry.status === "verified" ? (
                    <span className="inline-flex items-center gap-1 rounded-[2px] bg-[#09090B]/88 px-2 py-0.5 text-[10px] font-semibold text-[#FAFAFA]">
                      <Check className="h-3 w-3 text-[#FF5A1F]" />
                      พร้อมเล่น
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-[2px] bg-[#09090B]/88 px-2 py-0.5 text-[10px] font-semibold text-[#FF5A1F]">
                      <Clock className="h-3 w-3" />
                      รอตรวจสลิป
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
                    {game.developer} · {game.fileSize} · เล่นแล้ว{" "}
                    {entry.playtimeHours.toFixed(1)} ชม.
                  </p>
                  <p className="mt-1 font-mono text-[11px] text-[#71717A]">
                    Ref: {entry.orderRef}
                  </p>
                </div>

                <div className="mt-3.5 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleDownloadInstaller(game.title, game.fileSize)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-[2px] bg-[#FF5A1F] px-3 py-2 text-xs font-bold text-[#09090B] transition-colors hover:bg-[#E04810]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>ดาวน์โหลด</span>
                  </button>

                  {game.hasWebGLDemo ? (
                    <button
                      type="button"
                      onClick={() => openWebGLDemo(game)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-[2px] bg-[#27272A] px-3 py-2 text-xs font-semibold text-[#FAFAFA] transition-colors hover:bg-[#3F3F46]"
                    >
                      <Globe className="h-3.5 w-3.5" />
                      <span>เล่นบนเว็บ</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled
                      className="inline-flex cursor-not-allowed items-center justify-center gap-1.5 rounded-[2px] bg-[#1C1C20] px-3 py-2 text-xs font-medium text-[#71717A]"
                    >
                      <span>Windows เท่านั้น</span>
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="mt-6 rounded-[2px] bg-[#121215] px-6 py-12 text-center">
          <p className="text-sm font-semibold text-[#FAFAFA]">ยังไม่มีเกมในคลัง</p>
          <p className="mt-1 text-xs text-[#A1A1AA]">
            เลือกเกมที่สนใจหรือรับเกมฟรีจากหน้าสำรวจเพื่อเริ่มเล่นได้ทันที
          </p>
          <Link
            href="/"
            className="mt-4 inline-block rounded-[2px] bg-[#FF5A1F] px-5 py-2 text-xs font-bold text-[#09090B] hover:bg-[#E04810]"
          >
            ไปหน้าสำรวจ
          </Link>
        </div>
      )}
    </div>
  );
}
