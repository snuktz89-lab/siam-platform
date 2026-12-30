"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Download,
  Globe,
  Check,
  Clock,
  ExternalLink,
  Loader2,
  Lock,
} from "lucide-react";
import { getGameById, getGameBySlug } from "@/data/mockGames";
import { useStore } from "@/components/StoreProvider";
import {
  fetchApprovedLibraryOrders,
  getBrowserSupabaseAccessToken,
  supabaseConfig,
} from "@/lib/supabase";
import type { Game } from "@/types/game";

interface DisplayLibraryItem {
  gameId: string;
  slug: string;
  title: string;
  developer: string;
  coverImage: string;
  fileSize: string;
  orderRef: string;
  status: "approved" | "pending";
  playtimeHours?: number;
  hasWebGLDemo: boolean;
  mockGame?: Game;
}

export default function LibraryPage() {
  const { library, openWebGLDemo, showToast, user } = useStore();
  const isSupabaseLive = supabaseConfig.isConfigured;

  const [supabaseItems, setSupabaseItems] = useState<DisplayLibraryItem[]>([]);
  const [loadingSupabase, setLoadingSupabase] = useState<boolean>(isSupabaseLive);
  const [authMissing, setAuthMissing] = useState<boolean>(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  useEffect(() => {
    if (!isSupabaseLive) return;

    let cancelled = false;
    async function loadApprovedGames() {
      setLoadingSupabase(true);
      setLoadError(null);

      const token = getBrowserSupabaseAccessToken();
      if (!token) {
        if (!cancelled) {
          setAuthMissing(true);
          setSupabaseItems([]);
          setLoadingSupabase(false);
        }
        return;
      }

      try {
        const orders = await fetchApprovedLibraryOrders(token);
        if (cancelled) return;

        const mapped: DisplayLibraryItem[] = orders
          .filter((order) => order.status === "approved" && order.games)
          .map((order) => {
            const g = order.games!;
            return {
              gameId: g.id,
              slug: g.slug,
              title: g.title,
              developer: g.developer,
              coverImage: g.cover_image,
              fileSize: g.file_size,
              orderRef: order.order_ref,
              status: "approved",
              hasWebGLDemo: g.has_webgl_demo,
              mockGame: getGameBySlug(g.slug),
            };
          });

        setAuthMissing(false);
        setSupabaseItems(mapped);
      } catch {
        if (!cancelled) {
          setLoadError("ไม่สามารถโหลดคลังเกมจาก Supabase ได้ในขณะนี้");
        }
      } finally {
        if (!cancelled) {
          setLoadingSupabase(false);
        }
      }
    }

    loadApprovedGames();
    return () => {
      cancelled = true;
    };
  }, [isSupabaseLive]);

  const mockItems: DisplayLibraryItem[] = library
    .map((entry) => {
      const game = getGameById(entry.gameId);
      if (!game) return null;
      return {
        gameId: game.id,
        slug: game.slug,
        title: game.title,
        developer: game.developer,
        coverImage: game.coverImage,
        fileSize: game.fileSize,
        orderRef: entry.orderRef,
        status: entry.status === "verified" ? "approved" : "pending",
        playtimeHours: entry.playtimeHours,
        hasWebGLDemo: game.hasWebGLDemo,
        mockGame: game,
      } satisfies DisplayLibraryItem;
    })
    .filter((item): item is DisplayLibraryItem => item !== null);

  const items = isSupabaseLive ? supabaseItems : mockItems;

  const handleDownloadInstaller = async (item: DisplayLibraryItem) => {
    if (!isSupabaseLive) {
      showToast(
        `โหมดตัวอย่าง: เตรียมไฟล์ตัวติดตั้ง "${item.title}" (${item.fileSize}) — เชื่อมต่อ Supabase + R2 เพื่อใช้ Signed URL จริง`
      );
      return;
    }

    const token = getBrowserSupabaseAccessToken();
    if (!token) {
      showToast("กรุณาเข้าสู่ระบบก่อนดาวน์โหลดตัวติดตั้ง");
      return;
    }

    setDownloadingId(item.gameId);
    try {
      const res = await fetch(`/api/download/${encodeURIComponent(item.gameId)}`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const payload = (await res.json()) as {
        downloadUrl?: string;
        expiresInSeconds?: number;
        error?: string;
      };

      if (!res.ok || !payload.downloadUrl) {
        showToast(
          res.status === 403
            ? "ไม่มีสิทธิ์ดาวน์โหลด: คำสั่งซื้อยังไม่ผ่านการอนุมัติ"
            : payload.error ?? "ไม่สามารถสร้างลิงก์ดาวน์โหลดได้"
        );
        return;
      }

      const minutes = Math.round((payload.expiresInSeconds ?? 600) / 60);
      showToast(
        `สร้างลิงก์ดาวน์โหลด "${item.title}" สำเร็จ (ใช้ได้ภายใน ${minutes} นาที)`
      );
      window.open(payload.downloadUrl, "_blank", "noopener,noreferrer");
    } catch {
      showToast("เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์ดาวน์โหลด");
    } finally {
      setDownloadingId(null);
    }
  };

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
              {isSupabaseLive ? "Supabase + R2" : "Demo Mode"}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-[#A1A1AA]">
            {isSupabaseLive
              ? "แสดงเฉพาะเกมที่คำสั่งซื้อได้รับการอนุมัติแล้ว (Signed URL 10 นาที)"
              : `${user.isLoggedIn ? user.displayName : "โหมดผู้เยี่ยมชม"} · ทั้งหมด ${items.length} เกม`}
          </p>
        </div>

        <Link
          href="/"
          className="inline-flex items-center self-start rounded-[2px] bg-[#121215] px-3.5 py-2 text-xs font-medium text-[#FAFAFA] transition-colors hover:bg-[#27272A] sm:self-auto"
        >
          สำรวจเกมเพิ่ม
        </Link>
      </div>

      {/* Loading State (Live Supabase) */}
      {loadingSupabase ? (
        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((idx) => (
            <div
              key={idx}
              className="aspect-[16/12] animate-pulse rounded-[2px] bg-[#121215]"
            />
          ))}
        </div>
      ) : authMissing ? (
        <div className="mt-6 rounded-[2px] border border-[#27272A] bg-[#121215] px-6 py-12 text-center">
          <Lock className="mx-auto h-6 w-6 text-[#FF5A1F]" />
          <p className="mt-3 text-sm font-semibold text-[#FAFAFA]">
            กรุณาเข้าสู่ระบบเพื่อดูคลังเกมของคุณ
          </p>
          <p className="mt-1 text-xs text-[#A1A1AA]">
            ระบบจะแสดงเฉพาะเกมที่ผ่านการอนุมัติคำสั่งซื้อภายใต้บัญชีของคุณ (RLS Protected)
          </p>
          <Link
            href="/"
            className="mt-4 inline-block rounded-[2px] bg-[#FF5A1F] px-5 py-2 text-xs font-bold text-[#09090B] hover:bg-[#E04810]"
          >
            กลับหน้าสำรวจ
          </Link>
        </div>
      ) : loadError ? (
        <div className="mt-6 rounded-[2px] border border-[#27272A] bg-[#121215] px-6 py-10 text-center">
          <p className="text-sm font-semibold text-[#FAFAFA]">{loadError}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-4 rounded-[2px] bg-[#27272A] px-4 py-2 text-xs font-semibold text-[#FAFAFA] hover:bg-[#3F3F46]"
          >
            ลองใหม่อีกครั้ง
          </button>
        </div>
      ) : items.length > 0 ? (
        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => {
            const isDownloading = downloadingId === item.gameId;
            return (
              <article
                key={`${item.gameId}-${item.orderRef}`}
                className="store-card flex flex-col overflow-hidden rounded-[2px] bg-[#121215]"
              >
                {/* 16:9 Art */}
                <div className="relative aspect-video w-full overflow-hidden bg-[#09090B]">
                  <Link href={`/games/${item.slug}`}>
                    <img
                      src={item.coverImage}
                      alt={item.title}
                      className="h-full w-full object-cover transition-transform duration-300 hover:scale-[1.03]"
                    />
                  </Link>

                  {/* Minimal Status Tag */}
                  <div className="absolute left-2 top-2">
                    {item.status === "approved" ? (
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
                        href={`/games/${item.slug}`}
                        className="line-clamp-1 text-sm font-bold text-[#FAFAFA] hover:text-[#FF5A1F]"
                      >
                        {item.title}
                      </Link>
                      <Link
                        href={`/games/${item.slug}`}
                        aria-label={`เปิดหน้ารายละเอียด ${item.title}`}
                        className="text-[#71717A] hover:text-[#FAFAFA]"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                    <p className="mt-0.5 text-xs text-[#A1A1AA]">
                      {item.developer} · {item.fileSize}
                      {typeof item.playtimeHours === "number"
                        ? ` · เล่นแล้ว ${item.playtimeHours.toFixed(1)} ชม.`
                        : ""}
                    </p>
                    <p className="mt-1 font-mono text-[11px] text-[#71717A]">
                      Ref: {item.orderRef}
                    </p>
                  </div>

                  <div className="mt-3.5 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      disabled={isDownloading}
                      onClick={() => handleDownloadInstaller(item)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-[2px] bg-[#FF5A1F] px-3 py-2 text-xs font-bold text-[#09090B] transition-colors hover:bg-[#E04810] disabled:cursor-wait disabled:opacity-70"
                    >
                      {isDownloading ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Download className="h-3.5 w-3.5" />
                      )}
                      <span>{isDownloading ? "กำลังสร้างลิงก์..." : "ดาวน์โหลด"}</span>
                    </button>

                    {item.hasWebGLDemo && item.mockGame ? (
                      <button
                        type="button"
                        onClick={() => openWebGLDemo(item.mockGame!)}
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
            );
          })}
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
