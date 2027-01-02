"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Shield,
  LogIn,
  Plus,
  Check,
  EyeOff,
  Pencil,
  Trash2,
  ExternalLink,
  Loader2,
  RefreshCw,
  Lock,
  Newspaper,
} from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import { CoverImageInput } from "@/components/CoverImageInput";
import { getBrowserSupabaseAccessToken } from "@/lib/supabase";
import {
  deleteAdminGame,
  fetchAllGamesForAdmin,
  isAdminEmail,
  normalizeCoverImageUrl,
  saveAdminGame,
  updateAdminGameStatus,
  type AdminGameRecord,
  type AdminGameStatus,
} from "@/lib/admin";

interface FormState {
  id?: string;
  slug?: string;
  title: string;
  developer: string;
  playUrl: string;
  coverImageUrl: string;
  description: string;
  status: AdminGameStatus;
  hasInGamePurchases: boolean;
  isAiAssisted: boolean;
  isFeatured: boolean;
  openExternal: boolean;
  isInDevelopment: boolean;
}

const EMPTY_FORM: FormState = {
  title: "",
  developer: "",
  playUrl: "",
  coverImageUrl: "",
  description: "",
  status: "approved",
  hasInGamePurchases: false,
  isAiAssisted: false,
  isFeatured: false,
  openExternal: false,
  isInDevelopment: false,
};

export default function AdminPage() {
  const { user, authLoading, openAuthModal, showToast, refreshCatalogGames } =
    useStore();
  const isAdmin = isAdminEmail(user?.email);

  const [games, setGames] = useState<AdminGameRecord[]>([]);
  const [statusFilter, setStatusFilter] = useState<"all" | "pending" | "approved">("all");
  const [loadingList, setLoadingList] = useState(false);
  const [listError, setListError] = useState<string | null>(null);

  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [busyRowId, setBusyRowId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [previewFailedUrl, setPreviewFailedUrl] = useState<string | null>(null);
  const [fetchingNews, setFetchingNews] = useState(false);
  const [fetchNewsProgress, setFetchNewsProgress] = useState<string | null>(
    null
  );
  const [newsResult, setNewsResult] = useState<{
    ok: boolean;
    message: string;
    articles?: { slug: string; title: string }[];
  } | null>(null);

  const handleFetchNewsNow = async () => {
    const TOTAL_ROUNDS = 3;
    setFetchingNews(true);
    setFetchNewsProgress(`กำลังดึงข่าว 1/${TOTAL_ROUNDS}...`);
    setNewsResult(null);

    const collectedArticles: { slug: string; title: string }[] = [];
    let lastModelUsed = "";

    try {
      const token = await getBrowserSupabaseAccessToken();
      const headers: Record<string, string> = {};
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      for (let round = 1; round <= TOTAL_ROUNDS; round++) {
        setFetchNewsProgress(
          collectedArticles.length > 0
            ? `ดึงสำเร็จ ${collectedArticles.length}/${TOTAL_ROUNDS} ข่าว — กำลังดึงข่าว ${round}/${TOTAL_ROUNDS}...`
            : `กำลังดึงข่าว ${round}/${TOTAL_ROUNDS}...`
        );

        const res = await fetch("/api/cron/fetch-news?limit=1", {
          method: "POST",
          headers,
        });
        const rawText = await res.text();

        interface FetchNewsApiResponse {
          ok?: boolean;
          inserted?: number;
          modelUsed?: string;
          message?: string;
          error?: string;
          timingsMs?: Record<string, number>;
          articles?: { slug: string; title: string }[];
        }

        let data: FetchNewsApiResponse | null = null;

        try {
          data = JSON.parse(rawText) as FetchNewsApiResponse;
        } catch {
          data = null;
        }

        if (!res.ok || !data?.ok) {
          const fallbackDetail = rawText.trim()
            ? rawText
                .replace(/<[^>]+>/g, " ")
                .replace(/\s+/g, " ")
                .trim()
                .slice(0, 260)
            : "ไม่มีข้อความตอบกลับจากเซิร์ฟเวอร์";
          const timingNote = data?.timingsMs
            ? ` [${JSON.stringify(data.timingsMs)}]`
            : "";
          const errMsg =
            (data?.error ||
              `ดึงข่าวรอบที่ ${round} ไม่สำเร็จ (HTTP ${res.status}): ${fallbackDetail}`) +
            timingNote;

          setNewsResult({
            ok: collectedArticles.length > 0,
            message:
              collectedArticles.length > 0
                ? `ดึงได้ ${collectedArticles.length} ข่าว แล้วพบข้อผิดพลาดในรอบที่ ${round}: ${errMsg}`
                : errMsg,
            articles: collectedArticles,
          });
          showToast(errMsg);
          return;
        }

        if (data.modelUsed) lastModelUsed = data.modelUsed;
        const added = data.articles ?? [];
        if (added.length > 0) {
          collectedArticles.push(...added);
          setNewsResult({
            ok: true,
            message: `ดึงสำเร็จ ${collectedArticles.length}/${TOTAL_ROUNDS} ข่าว${lastModelUsed ? ` (${lastModelUsed})` : ""}...`,
            articles: [...collectedArticles],
          });
        }

        // Stop early if feeds have no more unseen articles
        if ((data.inserted ?? 0) === 0) {
          break;
        }
      }

      const finalMsg =
        collectedArticles.length > 0
          ? `ดึงและสรุปสกู๊ปข่าวเกมใหม่สำเร็จ ${collectedArticles.length} ข่าว${lastModelUsed ? ` (${lastModelUsed})` : ""}!`
          : "ข่าวล่าสุดทั้งหมดมีอยู่ในระบบแล้ว (ไม่มีข่าวใหม่เพิ่ม)";
      setNewsResult({
        ok: true,
        message: finalMsg,
        articles: collectedArticles,
      });
      showToast(finalMsg);
    } catch (err) {
      const detail = err instanceof Error ? err.message : String(err);
      const msg = `เชื่อมต่อ /api/cron/fetch-news ไม่สำเร็จ: ${detail}`;
      setNewsResult({
        ok: collectedArticles.length > 0,
        message: msg,
        articles: collectedArticles,
      });
      showToast(msg);
    } finally {
      setFetchingNews(false);
      setFetchNewsProgress(null);
    }
  };

  const loadGames = useCallback(async () => {
    setLoadingList(true);
    setListError(null);
    const { games: rows, error } = await fetchAllGamesForAdmin();
    if (error) {
      setListError(error);
    } else {
      setGames(rows);
    }
    setLoadingList(false);
  }, []);

  useEffect(() => {
    if (!authLoading && isAdmin) {
      void loadGames();
    }
  }, [authLoading, isAdmin, loadGames]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;

    setSaving(true);
    const { game, error } = await saveAdminGame(form);
    setSaving(false);

    if (error || !game) {
      showToast(`บันทึกไม่สำเร็จ: ${error ?? "เกิดข้อผิดพลาด"}`);
      return;
    }

    if (form.id) {
      setGames((prev) => prev.map((g) => (g.id === game.id ? game : g)));
      showToast(`อัปเดตเกม "${game.title}" เรียบร้อยแล้ว`);
    } else {
      setGames((prev) => [game, ...prev]);
      showToast(
        game.status === "approved"
          ? `เพิ่มและเผยแพร่ "${game.title}" ขึ้นหน้าเว็บทันทีแล้ว!`
          : `บันทึกเกม "${game.title}" (${game.status}) เรียบร้อยแล้ว`
      );
    }

    setForm(EMPTY_FORM);
    void refreshCatalogGames();
  };

  const handleEdit = (row: AdminGameRecord) => {
    setForm({
      id: row.id,
      slug: row.slug,
      title: row.title,
      developer: row.developer ?? "",
      playUrl: row.play_url ?? "",
      coverImageUrl: row.cover_image_url || row.cover_image || "",
      description: row.description ?? "",
      status: row.status,
      hasInGamePurchases: Boolean(row.has_in_game_purchases),
      isAiAssisted: Boolean(row.is_ai_assisted),
      isFeatured: Boolean(row.is_featured),
      openExternal: Boolean(row.open_external),
      isInDevelopment:
        Boolean(row.badges?.includes("IN DEVELOPMENT")) ||
        Boolean(row.categories?.includes("In Development")),
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleToggleStatus = async (row: AdminGameRecord) => {
    const nextStatus: AdminGameStatus =
      row.status === "approved" ? "pending" : "approved";
    setBusyRowId(row.id);
    const { error } = await updateAdminGameStatus(row.id, nextStatus);
    setBusyRowId(null);

    if (error) {
      showToast(`เปลี่ยนสถานะไม่สำเร็จ: ${error}`);
      return;
    }

    setGames((prev) =>
      prev.map((g) => (g.id === row.id ? { ...g, status: nextStatus } : g))
    );
    void refreshCatalogGames();
    showToast(
      nextStatus === "approved"
        ? `อนุมัติและเผยแพร่ "${row.title}" แล้ว`
        : `ซ่อนเกม "${row.title}" จากหน้าเว็บแล้ว`
    );
  };

  const handleDelete = async (row: AdminGameRecord) => {
    if (confirmDeleteId !== row.id) {
      setConfirmDeleteId(row.id);
      return;
    }

    setBusyRowId(row.id);
    const { error } = await deleteAdminGame(row.id, row.slug);
    setBusyRowId(null);
    setConfirmDeleteId(null);

    if (error) {
      showToast(`ลบเกมไม่สำเร็จ: ${error}`);
      return;
    }

    setGames((prev) => prev.filter((g) => g.id !== row.id));
    if (form.id === row.id) setForm(EMPTY_FORM);
    void refreshCatalogGames();
    showToast(`ลบเกม "${row.title}" ออกจากฐานข้อมูลแล้ว`);
  };

  // Loading auth state
  if (authLoading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-40 animate-pulse rounded-[2px] bg-[#121215]" />
      </div>
    );
  }

  // Gate 1: Not signed in
  if (!user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="rounded-[2px] border border-[#27272A] bg-[#121215] p-8">
          <Lock className="mx-auto h-7 w-7 text-[#FF5A1F]" />
          <h1 className="mt-3 text-lg font-bold text-[#FAFAFA]">
            SIAM Admin Dashboard
          </h1>
          <p className="mt-1.5 text-xs text-[#A1A1AA]">
            กรุณาเข้าสู่ระบบด้วยบัญชี Google ผู้ดูแลระบบเพื่อจัดการเกมบนพอร์ทัล
          </p>
          <button
            type="button"
            onClick={openAuthModal}
            className="mt-5 inline-flex items-center gap-2 rounded-[2px] bg-[#FF5A1F] px-5 py-2.5 text-xs font-bold text-[#09090B] hover:bg-[#E04810]"
          >
            <LogIn className="h-4 w-4" />
            <span>เข้าสู่ระบบด้วย Google</span>
          </button>
        </div>
      </div>
    );
  }

  // Gate 2: Signed in, but not snuktz89@gmail.com
  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="rounded-[2px] border border-[#27272A] bg-[#121215] p-8">
          <Shield className="mx-auto h-7 w-7 text-rose-400" />
          <h1 className="mt-3 text-lg font-bold text-[#FAFAFA]">
            ไม่มีสิทธิ์เข้าถึงหน้านี้ (403)
          </h1>
          <p className="mt-1.5 text-xs text-[#A1A1AA]">
            หน้าจัดการระบบสงวนสิทธิ์เฉพาะผู้ดูแลระบบ SIAM เท่านั้น
          </p>
          <Link
            href="/"
            className="mt-5 inline-block rounded-[2px] bg-[#27272A] px-5 py-2 text-xs font-semibold text-[#FAFAFA] hover:bg-[#3F3F46]"
          >
            กลับหน้าแรก SIAM
          </Link>
        </div>
      </div>
    );
  }

  const previewCover = normalizeCoverImageUrl(form.coverImageUrl);
  const showPreviewError = Boolean(previewCover) && previewFailedUrl === previewCover;
  const pendingCount = games.filter((g) => g.status === "pending").length;
  const approvedCount = games.filter((g) => g.status === "approved").length;
  const visibleGames = games.filter((g) => {
    if (statusFilter === "pending") return g.status === "pending";
    if (statusFilter === "approved") return g.status === "approved";
    return true;
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 border-b border-[#27272A] pb-4 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-[#FF5A1F]">
            <Shield className="h-3.5 w-3.5" />
            <span>SIAM ADMIN</span>
          </div>
          <h1 className="mt-1 text-xl font-bold tracking-tight text-[#FAFAFA] sm:text-2xl">
            จัดการเกมบนพอร์ทัล (Supabase Live)
          </h1>
          <p className="mt-0.5 text-xs text-[#A1A1AA]">
            ผู้ดูแล: {user.email} · เกมในฐานข้อมูลทั้งหมด {games.length} เกม
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void handleFetchNewsNow()}
            disabled={fetchingNews}
            className="inline-flex items-center gap-1.5 rounded-[2px] bg-[#F97316] px-3.5 py-2 text-xs font-bold text-[#09090B] transition-colors hover:bg-[#EA580C] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {fetchingNews ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Newspaper className="h-3.5 w-3.5" />
            )}
            <span>{fetchNewsProgress ?? "ดึงข่าวเกมเดี๋ยวนี้"}</span>
          </button>
          <button
            type="button"
            onClick={() => void loadGames()}
            disabled={loadingList}
            className="inline-flex items-center gap-1.5 rounded-[2px] bg-[#121215] px-3 py-2 text-xs font-medium text-[#FAFAFA] hover:bg-[#27272A]"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loadingList ? "animate-spin" : ""}`} />
            <span>รีเฟรช</span>
          </button>
          <Link
            href="/"
            className="inline-flex items-center rounded-[2px] bg-[#27272A] px-3.5 py-2 text-xs font-medium text-[#FAFAFA] hover:bg-[#3F3F46]"
          >
            ดูหน้าเว็บจริง
          </Link>
        </div>
      </div>

      {/* Live News Fetch Result Banner */}
      {newsResult && (
        <div
          className={`mt-4 rounded-[2px] border p-4 text-xs ${
            newsResult.ok
              ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-200"
              : "border-rose-500/40 bg-rose-500/10 text-rose-200"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-semibold">{newsResult.message}</p>
            <Link
              href="/news"
              className="inline-flex items-center gap-1 font-bold text-[#F97316] hover:underline"
            >
              <span>เปิดดูหน้าข่าวสาร (/news)</span>
              <ExternalLink className="h-3 w-3" />
            </Link>
          </div>
          {newsResult.articles && newsResult.articles.length > 0 && (
            <ul className="mt-2.5 space-y-1 border-t border-emerald-500/20 pt-2">
              {newsResult.articles.map((art) => (
                <li key={art.slug}>
                  <Link
                    href={`/news/${art.slug}`}
                    className="text-[#FAFAFA] hover:text-[#F97316] hover:underline"
                  >
                    • {art.title}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Add / Edit Game Form */}
      <section className="mt-5 rounded-[2px] border-l-2 border-[#FF5A1F] bg-[#121215] p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wider text-[#FAFAFA]">
            {form.id ? `แก้ไขเกม: ${form.title}` : "เพิ่มเกมใหม่ลง SIAM"}
          </h2>
          {form.id && (
            <button
              type="button"
              onClick={() => setForm(EMPTY_FORM)}
              className="text-xs text-[#A1A1AA] underline hover:text-[#FAFAFA]"
            >
              ยกเลิกการแก้ไข (เพิ่มเกมใหม่)
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Left Inputs */}
          <div className="space-y-3.5 lg:col-span-8">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="admin-title"
                  className="block text-[11px] font-semibold text-[#A1A1AA]"
                >
                  ชื่อเกม *
                </label>
                <input
                  id="admin-title"
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                  placeholder="เช่น Bangkok Shadow Blade"
                  className="mt-1 h-9 w-full rounded-[2px] border border-[#27272A] bg-[#09090B] px-3 text-xs text-[#FAFAFA] placeholder-[#52525B] focus:border-[#52525B] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-dev"
                  className="block text-[11px] font-semibold text-[#A1A1AA]"
                >
                  ชื่อสตูดิโอ / ผู้พัฒนา
                </label>
                <input
                  id="admin-dev"
                  type="text"
                  value={form.developer}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, developer: e.target.value }))
                  }
                  placeholder="เช่น Naga Forge Studio"
                  className="mt-1 h-9 w-full rounded-[2px] border border-[#27272A] bg-[#09090B] px-3 text-xs text-[#FAFAFA] placeholder-[#52525B] focus:border-[#52525B] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-play-url"
                className="block text-[11px] font-semibold text-[#A1A1AA]"
              >
                ลิงก์ WebGL / ลิงก์เข้าเล่นเกม (`play_url`)
              </label>
              <input
                id="admin-play-url"
                type="text"
                inputMode="url"
                autoComplete="off"
                spellCheck={false}
                value={form.playUrl}
                onChange={(e) => setForm((f) => ({ ...f, playUrl: e.target.value }))}
                placeholder="https://your-game.itch.io/... หรือ https://..."
                className="mt-1 h-9 w-full rounded-[2px] border border-[#27272A] bg-[#09090B] px-3 text-xs text-[#FAFAFA] placeholder-[#52525B] focus:border-[#52525B] focus:outline-none"
              />
            </div>

            <CoverImageInput
              id="admin-cover-url"
              label="ภาพปก 16:9 (`cover_image_url`)"
              labelClassName="block text-[11px] font-semibold text-[#A1A1AA]"
              value={form.coverImageUrl}
              onChange={(nextUrl) => {
                setPreviewFailedUrl(null);
                setForm((f) => ({ ...f, coverImageUrl: nextUrl }));
              }}
              onStatusMessage={(msg) => showToast(msg)}
            />

            <div>
              <label
                htmlFor="admin-desc"
                className="block text-[11px] font-semibold text-[#A1A1AA]"
              >
                คำอธิบายเกม (`description`)
              </label>
              <textarea
                id="admin-desc"
                rows={3}
                value={form.description}
                onChange={(e) =>
                  setForm((f) => ({ ...f, description: e.target.value }))
                }
                placeholder="อธิบายแนวเกม ระบบการเล่น หรือวิธีควบคุมสั้นๆ..."
                className="mt-1 w-full resize-none rounded-[2px] border border-[#27272A] bg-[#09090B] px-3 py-2 text-xs text-[#FAFAFA] placeholder-[#52525B] focus:border-[#52525B] focus:outline-none"
              />
            </div>

            {/* Checkboxes */}
            <div className="flex flex-wrap gap-4 pt-1 text-xs text-[#D4D4D8]">
              <label className="inline-flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.hasInGamePurchases}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, hasInGamePurchases: e.target.checked }))
                  }
                  className="accent-[#FF5A1F]"
                />
                <span>มีการซื้อขายในเกม (In-Game Purchases)</span>
              </label>
              <label className="inline-flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.isAiAssisted}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, isAiAssisted: e.target.checked }))
                  }
                  className="accent-[#FF5A1F]"
                />
                <span>AI-Assisted</span>
              </label>
              <label className="inline-flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.isFeatured}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, isFeatured: e.target.checked }))
                  }
                  className="accent-[#FF5A1F]"
                />
                <span>ปักหมุดขึ้น Hero Banner</span>
              </label>
              <label className="inline-flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.openExternal}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, openExternal: e.target.checked }))
                  }
                  className="accent-[#F97316]"
                />
                <span>เปิดแท็บใหม่ตรงไปเว็บผู้พัฒนา (ไม่ฝัง iframe)</span>
              </label>
              <label className="inline-flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.isInDevelopment}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, isInDevelopment: e.target.checked }))
                  }
                  className="accent-[#F97316]"
                />
                <span>อยู่ระหว่างพัฒนา (IN DEVELOPMENT / Wishlist)</span>
              </label>
            </div>
          </div>

          {/* Right Preview + Status + Submit */}
          <div className="flex flex-col justify-between gap-4 lg:col-span-4">
            <div>
              <p className="text-[11px] font-semibold text-[#A1A1AA]">
                ตัวอย่างภาพปก (16:9)
              </p>
              <div className="mt-1 aspect-video w-full overflow-hidden rounded-[2px] border border-[#27272A] bg-[#09090B]">
                {previewCover && !showPreviewError ? (
                  <img
                    src={previewCover}
                    alt="ตัวอย่างภาพปก"
                    onError={() => setPreviewFailedUrl(previewCover)}
                    className="h-full w-full object-cover"
                  />
                ) : showPreviewError ? (
                  <div className="flex h-full flex-col items-center justify-center gap-1 px-4 text-center text-[11px] text-amber-300">
                    <span>โหลดภาพจากลิงก์นี้ไม่ได้</span>
                    <span className="text-[#A1A1AA]">
                      ลองกด &ldquo;อัปโหลดรูป&rdquo; หรือ Ctrl+V รูปภาพแทนได้เลย
                    </span>
                  </div>
                ) : (
                  <div className="flex h-full items-center justify-center text-xs text-[#52525B]">
                    วางลิงก์หรืออัปโหลดภาพปกเพื่อดูตัวอย่าง
                  </div>
                )}
              </div>

              <div className="mt-4">
                <p className="text-[11px] font-semibold text-[#A1A1AA]">
                  สถานะการเผยแพร่ (`status`)
                </p>
                <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { value: "approved", label: "Approved" },
                      { value: "pending", label: "ซ่อน/รอตรวจ" },
                      { value: "rejected", label: "Rejected" },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, status: opt.value }))}
                      className={`rounded-[2px] py-2 text-xs font-bold transition-colors ${
                        form.status === opt.value
                          ? "bg-[#FF5A1F] text-[#09090B]"
                          : "bg-[#09090B] text-[#A1A1AA] hover:bg-[#27272A] hover:text-[#FAFAFA]"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                disabled={saving || !form.title.trim()}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-[2px] bg-[#FF5A1F] px-4 py-2.5 text-xs font-bold text-[#09090B] transition-colors hover:bg-[#E04810] disabled:cursor-not-allowed disabled:bg-[#27272A] disabled:text-[#71717A]"
              >
                {saving ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Plus className="h-3.5 w-3.5" />
                )}
                <span>{form.id ? "อัปเดตข้อมูลเกม" : "บันทึกเข้า Supabase"}</span>
              </button>
              <button
                type="button"
                onClick={() => setForm(EMPTY_FORM)}
                className="rounded-[2px] bg-[#27272A] px-3.5 py-2.5 text-xs font-medium text-[#FAFAFA] hover:bg-[#3F3F46]"
              >
                ล้าง
              </button>
            </div>
          </div>
        </form>
      </section>

      {/* Games List from Supabase */}
      <section className="mt-6">
        <div className="flex flex-col justify-between gap-2.5 border-b border-[#27272A] pb-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#FAFAFA]">
              คิวตรวจสอบ &amp; รายการเกมใน Supabase
            </h2>
            <p className="mt-0.5 text-[11px] text-[#A1A1AA]">
              เกมที่ส่งมาจากหน้า /submit จะมารอที่นี่โดยอัตโนมัติ — อ่านรายละเอียดแล้วกด Approve ได้ทันที
            </p>
          </div>

          <div className="inline-flex gap-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setStatusFilter("pending")}
              className={`rounded-[2px] px-2.5 py-1.5 transition-colors ${
                statusFilter === "pending"
                  ? "bg-[#FF5A1F] text-[#09090B]"
                  : "bg-[#121215] text-[#A1A1AA] hover:text-[#FAFAFA]"
              }`}
            >
              รอตรวจ ({pendingCount})
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter("approved")}
              className={`rounded-[2px] px-2.5 py-1.5 transition-colors ${
                statusFilter === "approved"
                  ? "bg-[#FF5A1F] text-[#09090B]"
                  : "bg-[#121215] text-[#A1A1AA] hover:text-[#FAFAFA]"
              }`}
            >
              เผยแพร่แล้ว ({approvedCount})
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter("all")}
              className={`rounded-[2px] px-2.5 py-1.5 transition-colors ${
                statusFilter === "all"
                  ? "bg-[#FF5A1F] text-[#09090B]"
                  : "bg-[#121215] text-[#A1A1AA] hover:text-[#FAFAFA]"
              }`}
            >
              ทั้งหมด ({games.length})
            </button>
          </div>
        </div>

        {listError && (
          <div className="mt-3 rounded-[2px] border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-300">
            โหลดรายการไม่สำเร็จ: {listError}
          </div>
        )}

        {loadingList ? (
          <div className="mt-4 space-y-2">
            {[0, 1].map((i) => (
              <div
                key={i}
                className="h-20 animate-pulse rounded-[2px] bg-[#121215]"
              />
            ))}
          </div>
        ) : visibleGames.length === 0 ? (
          <div className="mt-4 rounded-[2px] bg-[#121215] px-6 py-10 text-center text-xs text-[#A1A1AA]">
            {statusFilter === "pending"
              ? "ไม่มีเกมค้างรอตรวจสอบในขณะนี้"
              : "ยังไม่มีเกมในตาราง public.games — ลองเพิ่มเกมจากฟอร์มด้านบน หรือทดสอบส่งจากหน้า /submit ได้เลย"}
          </div>
        ) : (
          <div className="mt-4 space-y-2.5">
            {visibleGames.map((row) => {
              const isBusy = busyRowId === row.id;
              const cover = row.cover_image_url || row.cover_image || "";
              return (
                <article
                  key={row.id}
                  className="flex flex-col justify-between gap-3 rounded-[2px] bg-[#121215] p-3.5 sm:flex-row sm:items-center"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <div className="aspect-video w-24 shrink-0 overflow-hidden rounded-[2px] bg-[#09090B]">
                      {cover ? (
                        <img
                          src={cover}
                          alt={row.title}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-[10px] text-[#52525B]">
                          NO IMG
                        </div>
                      )}
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <h3 className="truncate text-sm font-bold text-[#FAFAFA]">
                          {row.title}
                        </h3>
                        <span
                          className={`rounded-[2px] px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                            row.status === "approved"
                              ? "bg-[#FF5A1F] text-[#09090B]"
                              : "bg-[#27272A] text-[#FAFAFA]"
                          }`}
                        >
                          {row.status}
                        </span>
                        {row.is_featured && (
                          <span className="rounded-[2px] bg-[#09090B] px-1.5 py-0.5 text-[10px] font-semibold text-[#FAFAFA]">
                            HERO
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 truncate text-xs text-[#A1A1AA]">
                        {row.developer || "Thai Indie Dev"} · /games/{row.slug}
                      </p>
                      {row.description && (
                        <p className="mt-1 line-clamp-2 text-xs text-[#D4D4D8]">
                          {row.description}
                        </p>
                      )}
                      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-[#71717A]">
                        {row.play_url && (
                          <a
                            href={row.play_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-mono text-[#FF5A1F] hover:underline"
                          >
                            <span>ทดสอบเปิด WebGL</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                        {row.contact_info && (
                          <span>ติดต่อผู้พัฒนา: {row.contact_info}</span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons: Approve / ซ่อนเกม / แก้ไข / ลบเกม */}
                  <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleToggleStatus(row)}
                      className={`inline-flex items-center gap-1 rounded-[2px] px-2.5 py-1.5 text-xs font-bold transition-colors ${
                        row.status === "approved"
                          ? "bg-[#27272A] text-[#FAFAFA] hover:bg-[#3F3F46]"
                          : "bg-[#FF5A1F] text-[#09090B] hover:bg-[#E04810]"
                      }`}
                    >
                      {row.status === "approved" ? (
                        <>
                          <EyeOff className="h-3.5 w-3.5" />
                          <span>ซ่อนเกม</span>
                        </>
                      ) : (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          <span>Approve</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleEdit(row)}
                      className="inline-flex items-center gap-1 rounded-[2px] bg-[#27272A] px-2.5 py-1.5 text-xs font-medium text-[#FAFAFA] hover:bg-[#3F3F46]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      <span>แก้ไข</span>
                    </button>

                    {row.status === "approved" && (
                      <Link
                        href={`/games/${row.slug}`}
                        target="_blank"
                        className="inline-flex items-center gap-1 rounded-[2px] bg-[#09090B] px-2.5 py-1.5 text-xs font-medium text-[#A1A1AA] hover:text-[#FAFAFA]"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        <span>ดูหน้าเกม</span>
                      </Link>
                    )}

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleDelete(row)}
                      onBlur={() => {
                        if (confirmDeleteId === row.id) setConfirmDeleteId(null);
                      }}
                      className={`inline-flex items-center gap-1 rounded-[2px] px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                        confirmDeleteId === row.id
                          ? "bg-rose-600 text-white hover:bg-rose-500"
                          : "bg-[#27272A] text-[#A1A1AA] hover:bg-rose-500/20 hover:text-rose-400"
                      }`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>
                        {confirmDeleteId === row.id ? "ยืนยันลบ?" : "ลบเกม"}
                      </span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
