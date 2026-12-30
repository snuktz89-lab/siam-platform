"use client";

import React from "react";
import Link from "next/link";
import {
  Download,
  Globe,
  Library as LibraryIcon,
  CheckCircle2,
  Clock,
  Compass,
  HardDrive,
  ExternalLink,
} from "lucide-react";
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
    showToast(`กำลังเตรียมไฟล์ตัวติดตั้ง "${title}" (${fileSize}) สำหรับ Windows...`);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#232A38] pb-6 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-[#D4AF37]">
            <LibraryIcon className="h-3.5 w-3.5" />
            Player Library
          </span>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#F8FAFC] sm:text-3xl">
            คลังเกมของฉัน
          </h1>
          <p className="mt-1 text-sm text-[#94A3B8]">
            บัญชีผู้เล่น:{" "}
            <span className="font-medium text-[#F8FAFC]">
              {user.isLoggedIn ? user.displayName : "โหมดผู้เยี่ยมชม (Local Browser State)"}
            </span>{" "}
            • เกมที่ครอบครองทั้งหมด{" "}
            <span className="font-semibold text-[#D4AF37]">{items.length}</span> เกม
          </p>
        </div>

        <Link
          href="/"
          className="inline-flex items-center gap-2 self-start rounded-xl border border-[#232A38] bg-[#141821] px-4 py-2.5 text-sm font-medium text-[#F8FAFC] transition-colors hover:border-[#D4AF37]/60 hover:text-[#D4AF37] sm:self-auto"
        >
          <Compass className="h-4 w-4 text-[#D4AF37]" />
          <span>เลือกซื้อเกมเพิ่มเติม</span>
        </Link>
      </div>

      {/* Library Grid */}
      {items.length > 0 ? (
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {items.map(({ entry, game }) => (
            <article
              key={entry.gameId}
              className="gold-glow-hover flex flex-col overflow-hidden rounded-2xl border border-[#232A38] bg-[#141821]"
            >
              {/* 16:9 Cover */}
              <div className="relative aspect-video w-full overflow-hidden bg-[#0B0D12]">
                <Link href={`/games/${game.slug}`}>
                  <img
                    src={game.coverImage}
                    alt={game.title}
                    className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                  />
                </Link>

                {/* Status Badge */}
                <div className="absolute left-3 top-3">
                  {entry.status === "verified" ? (
                    <span className="inline-flex items-center gap-1 rounded-md border border-emerald-400/40 bg-[#0B0D12]/85 px-2.5 py-1 text-[11px] font-semibold text-emerald-300 backdrop-blur-md">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      พร้อมเล่น (Verified)
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-md border border-[#D4AF37]/45 bg-[#0B0D12]/85 px-2.5 py-1 text-[11px] font-semibold text-[#E5C158] backdrop-blur-md">
                      <Clock className="h-3.5 w-3.5" />
                      รอตรวจสลิป PromptPay
                    </span>
                  )}
                </div>
              </div>

              {/* Body */}
              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      href={`/games/${game.slug}`}
                      className="line-clamp-1 text-base font-bold text-[#F8FAFC] transition-colors hover:text-[#D4AF37]"
                    >
                      {game.title}
                    </Link>
                    <Link
                      href={`/games/${game.slug}`}
                      aria-label={`เปิดหน้ารายละเอียด ${game.title}`}
                      className="text-[#94A3B8] hover:text-[#D4AF37]"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </Link>
                  </div>
                  <p className="mt-0.5 text-xs text-[#94A3B8]">
                    {game.thaiTitle} • {game.developer}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 rounded-xl border border-[#232A38] bg-[#0B0D12]/70 px-3 py-2 text-[11px] text-[#94A3B8]">
                    <span>
                      รหัสอ้างอิง:{" "}
                      <strong className="font-mono text-[#F8FAFC]">
                        {entry.orderRef}
                      </strong>
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <HardDrive className="h-3 w-3 text-[#D4AF37]" />
                      {game.fileSize}
                    </span>
                    <span>
                      เวลาเล่น:{" "}
                      <strong className="text-[#F8FAFC]">
                        {entry.playtimeHours.toFixed(1)} ชม.
                      </strong>
                    </span>
                  </div>
                </div>

                {/* Actions: Download Installer + Play on Web */}
                <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => handleDownloadInstaller(game.title, game.fileSize)}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#D4AF37] px-3.5 py-2.5 text-xs font-bold text-[#0B0D12] transition-colors hover:bg-[#E5C158]"
                  >
                    <Download className="h-4 w-4" />
                    <span>Download Installer</span>
                  </button>

                  {game.hasWebGLDemo ? (
                    <button
                      type="button"
                      onClick={() => openWebGLDemo(game)}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-500/10 px-3.5 py-2.5 text-xs font-semibold text-emerald-300 transition-colors hover:bg-emerald-500/20"
                    >
                      <Globe className="h-4 w-4" />
                      <span>Play on Web</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled
                      title="เกมนี้รองรับการติดตั้งบน Windows เท่านั้น"
                      className="inline-flex cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-[#232A38] bg-[#0B0D12]/60 px-3.5 py-2.5 text-xs font-medium text-[#94A3B8]/60"
                    >
                      <Globe className="h-4 w-4" />
                      <span>Windows เท่านั้น</span>
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="mt-10 flex flex-col items-center justify-center rounded-2xl border border-[#232A38] bg-[#141821] px-6 py-16 text-center">
          <LibraryIcon className="h-12 w-12 text-[#94A3B8]" />
          <h2 className="mt-4 text-lg font-bold text-[#F8FAFC]">
            ยังไม่มีเกมในคลังของคุณ
          </h2>
          <p className="mt-1 max-w-md text-sm text-[#94A3B8]">
            ลองสำรวจเกมอินดี้ไทยหรือรับเกมเล่นฟรีเข้าคลังเพื่อเริ่มเล่นได้ทันที
          </p>
          <Link
            href="/"
            className="mt-6 rounded-xl bg-[#D4AF37] px-6 py-3 text-sm font-bold text-[#0B0D12] hover:bg-[#E5C158]"
          >
            ไปหน้าสำรวจเกม
          </Link>
        </div>
      )}
    </div>
  );
}
