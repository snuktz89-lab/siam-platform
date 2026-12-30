"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Play,
  ShoppingBag,
  CheckCircle2,
  Calendar,
  HardDrive,
  Monitor,
  Globe,
  MapPin,
  Star,
  ThumbsUp,
  Sparkles,
  Download,
  Cpu,
  ShieldCheck,
  MessageSquarePlus,
} from "lucide-react";
import { formatPriceTHB } from "@/data/mockGames";
import { GameBadgePill } from "@/components/GameBadgePill";
import { useStore } from "@/components/StoreProvider";
import type { Game, GameReview } from "@/types/game";

interface GameDetailClientProps {
  game: Game;
  relatedGames: Game[];
}

export function GameDetailClient({ game, relatedGames }: GameDetailClientProps) {
  const {
    openWebGLDemo,
    openCheckout,
    isOwned,
    getLibraryEntry,
    addGameToLibrary,
    showToast,
    user,
  } = useStore();

  const [selectedShotIdx, setSelectedShotIdx] = useState(0);
  const [reqTab, setReqTab] = useState<"minimum" | "recommended">("minimum");
  const [reviews, setReviews] = useState<GameReview[]>(game.reviews);
  const [reviewText, setReviewText] = useState("");
  const [reviewRecommended, setReviewRecommended] = useState(true);

  const owned = isOwned(game.id);
  const libraryEntry = getLibraryEntry(game.id);
  const activeShot = game.screenshots[selectedShotIdx] ?? {
    id: "cover",
    url: game.bannerImage,
    caption: game.tagline,
  };

  const discountPercent =
    game.originalPriceTHB && game.originalPriceTHB > game.priceTHB
      ? Math.round(
          ((game.originalPriceTHB - game.priceTHB) / game.originalPriceTHB) * 100
        )
      : null;

  const handlePurchaseOrClaim = () => {
    if (game.priceTHB === 0) {
      addGameToLibrary(
        game,
        "Free Claim",
        `SI-FREE-${Math.floor(1000 + Math.random() * 9000)}`
      );
      showToast(`รับเกมฟรี "${game.title}" เข้าคลังเกมเรียบร้อยแล้ว!`);
    } else {
      openCheckout(game);
    }
  };

  const handleDownloadClick = () => {
    showToast(`กำลังเริ่มดาวน์โหลดตัวติดตั้ง ${game.title} (${game.fileSize})...`);
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = reviewText.trim();
    if (!trimmed) return;

    const nextReview: GameReview = {
      id: `rev-local-${Date.now()}`,
      author: user.isLoggedIn ? user.handle.replace("@", "") : "Guest_Gamer",
      avatarInitials: user.isLoggedIn ? user.avatarInitials : "GG",
      rating: reviewRecommended ? 5 : 3,
      hoursPlayed: libraryEntry?.playtimeHours ?? 1.5,
      date: "เมื่อสักครู่",
      recommended: reviewRecommended,
      comment: trimmed,
    };

    setReviews((prev) => [nextReview, ...prev]);
    setReviewText("");
    showToast("ส่งรีวิวของคุณเรียบร้อยแล้ว (Local Preview)");
  };

  const currentReq = game.systemRequirements[reqTab];

  return (
    <div className="pb-16">
      {/* FULL-WIDTH ATMOSPHERIC BANNER */}
      <section className="relative overflow-hidden border-b border-[#232A38] bg-[#0B0D12]">
        <div className="pointer-events-none absolute inset-0">
          <img
            src={game.bannerImage}
            alt=""
            aria-hidden="true"
            className="h-full w-full scale-105 object-cover opacity-25 blur-xl"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0B0D12]/60 via-[#0B0D12]/85 to-[#0B0D12]" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 pb-8 pt-6 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#94A3B8] transition-colors hover:text-[#D4AF37]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>กลับไปหน้าสำรวจเกม</span>
          </Link>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            {game.badges.map((badge) => (
              <GameBadgePill key={badge} badge={badge} size="md" />
            ))}
          </div>

          <div className="mt-3 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-[#F8FAFC] sm:text-4xl">
                {game.title}
              </h1>
              <p className="mt-1 text-base font-medium text-[#D4AF37]">
                {game.thaiTitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-sm text-[#94A3B8]">
              <span className="inline-flex items-center gap-1.5">
                <Star className="h-4 w-4 fill-[#D4AF37] text-[#D4AF37]" />
                <strong className="text-[#F8FAFC]">{game.rating.toFixed(1)}</strong>
                <span>({game.reviewCount} รีวิว)</span>
              </span>
              <span className="text-[#232A38]">|</span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-[#D4AF37]" />
                <span>
                  {game.developer} ({game.developerLocation})
                </span>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* MAIN TWO-COLUMN LAYOUT */}
      <div className="mx-auto mt-8 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* LEFT COLUMN (8 cols): Gallery, About, System Requirements, Reviews */}
          <div className="space-y-8 lg:col-span-8">
            {/* Screenshot & Trailer Gallery */}
            <section aria-label="แกลเลอรีภาพตัวอย่างเกม">
              <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-[#232A38] bg-[#141821]">
                <img
                  src={activeShot.url}
                  alt={activeShot.caption}
                  className="h-full w-full object-cover"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent px-5 pb-4 pt-12">
                  <p className="text-xs text-[#E2E8F0] sm:text-sm">
                    {activeShot.caption}
                  </p>
                </div>

                {game.hasWebGLDemo && (
                  <button
                    type="button"
                    onClick={() => openWebGLDemo(game)}
                    className="absolute right-4 top-4 inline-flex items-center gap-2 rounded-xl border border-[#D4AF37]/60 bg-[#0B0D12]/85 px-3.5 py-2 text-xs font-bold text-[#D4AF37] shadow-lg backdrop-blur-md transition-colors hover:bg-[#D4AF37] hover:text-[#0B0D12]"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    <span>เปิด WebGL Demo</span>
                  </button>
                )}
              </div>

              {/* Thumbnail Selector */}
              {game.screenshots.length > 1 && (
                <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-4">
                  {game.screenshots.map((shot, idx) => {
                    const active = idx === selectedShotIdx;
                    return (
                      <button
                        key={shot.id}
                        type="button"
                        onClick={() => setSelectedShotIdx(idx)}
                        className={`relative aspect-video overflow-hidden rounded-xl border transition-all ${
                          active
                            ? "border-[#D4AF37] ring-2 ring-[#D4AF37]/30"
                            : "border-[#232A38] opacity-70 hover:opacity-100"
                        }`}
                      >
                        <img
                          src={shot.url}
                          alt={shot.caption}
                          className="h-full w-full object-cover"
                        />
                      </button>
                    );
                  })}
                </div>
              )}
            </section>

            {/* AI-Assisted Transparency Card */}
            {game.isAIAssisted && game.aiDisclosure && (
              <section className="rounded-2xl border border-sky-400/25 bg-sky-500/5 p-5">
                <div className="flex items-start gap-3">
                  <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-sky-400" />
                  <div>
                    <h2 className="text-sm font-semibold text-sky-300">
                      AI-Assisted Transparency Disclosure
                    </h2>
                    <p className="mt-1 text-sm leading-relaxed text-[#CBD5E1]">
                      {game.aiDisclosure}
                    </p>
                  </div>
                </div>
              </section>
            )}

            {/* Description & Highlights */}
            <section className="rounded-2xl border border-[#232A38] bg-[#141821] p-6">
              <h2 className="text-lg font-bold text-[#F8FAFC]">เกี่ยวกับเกมนี้</h2>
              <p className="mt-3 text-sm leading-relaxed text-[#CBD5E1] sm:text-base sm:leading-7">
                {game.description}
              </p>

              <h3 className="mt-6 text-sm font-semibold uppercase tracking-wider text-[#D4AF37]">
                จุดเด่นภายในเกม
              </h3>
              <ul className="mt-3 space-y-2.5">
                {game.highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm leading-relaxed text-[#CBD5E1]"
                  >
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D4AF37]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* System Requirements */}
            <section className="rounded-2xl border border-[#232A38] bg-[#141821] p-6">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div className="flex items-center gap-2">
                  <Cpu className="h-5 w-5 text-[#D4AF37]" />
                  <h2 className="text-lg font-bold text-[#F8FAFC]">
                    ความต้องการของระบบ (System Requirements)
                  </h2>
                </div>

                <div className="inline-flex rounded-lg border border-[#232A38] bg-[#0B0D12] p-1 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setReqTab("minimum")}
                    className={`rounded-md px-3 py-1.5 transition-colors ${
                      reqTab === "minimum"
                        ? "bg-[#D4AF37] text-[#0B0D12]"
                        : "text-[#94A3B8] hover:text-[#F8FAFC]"
                    }`}
                  >
                    ขั้นต่ำ (Minimum)
                  </button>
                  <button
                    type="button"
                    onClick={() => setReqTab("recommended")}
                    className={`rounded-md px-3 py-1.5 transition-colors ${
                      reqTab === "recommended"
                        ? "bg-[#D4AF37] text-[#0B0D12]"
                        : "text-[#94A3B8] hover:text-[#F8FAFC]"
                    }`}
                  >
                    แนะนำ (Recommended)
                  </button>
                </div>
              </div>

              <dl className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {[
                  { label: "ระบบปฏิบัติการ (OS)", value: currentReq.os },
                  { label: "หน่วยประมวลผล (CPU)", value: currentReq.processor },
                  { label: "หน่วยความจำ (RAM)", value: currentReq.memory },
                  { label: "การ์ดจอ (GPU)", value: currentReq.graphics },
                  { label: "พื้นที่จัดเก็บ (Storage)", value: currentReq.storage },
                ].map((spec) => (
                  <div
                    key={spec.label}
                    className="rounded-xl border border-[#232A38] bg-[#0B0D12]/80 px-4 py-3"
                  >
                    <dt className="text-xs text-[#94A3B8]">{spec.label}</dt>
                    <dd className="mt-1 text-sm font-medium text-[#F8FAFC]">
                      {spec.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>

            {/* Reviews Section */}
            <section className="rounded-2xl border border-[#232A38] bg-[#141821] p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-lg font-bold text-[#F8FAFC]">
                    รีวิวจากผู้เล่น ({reviews.length})
                  </h2>
                  <p className="mt-0.5 text-xs text-[#94A3B8]">
                    ส่วนรีวิวแบบ Preview (พร้อมเชื่อมต่อตาราง `reviews` บน Supabase)
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4AF37]/35 bg-[#D4AF37]/10 px-3 py-1.5 text-xs font-semibold text-[#D4AF37]">
                  <ThumbsUp className="h-3.5 w-3.5" />
                  แนะนำเป็นอย่างยิ่ง ({game.rating.toFixed(1)} / 5.0)
                </span>
              </div>

              {/* Write a Quick Review Form */}
              <form
                onSubmit={handleReviewSubmit}
                className="mt-5 rounded-xl border border-[#232A38] bg-[#0B0D12]/80 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-[#F8FAFC]">
                    <MessageSquarePlus className="h-4 w-4 text-[#D4AF37]" />
                    แบ่งปันความประทับใจให้เพื่อนเกมเมอร์
                  </span>
                  <div className="flex items-center gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => setReviewRecommended(true)}
                      className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                        reviewRecommended
                          ? "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/40"
                          : "text-[#94A3B8] hover:text-[#F8FAFC]"
                      }`}
                    >
                      แนะนำเกมนี้
                    </button>
                    <button
                      type="button"
                      onClick={() => setReviewRecommended(false)}
                      className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                        !reviewRecommended
                          ? "bg-amber-500/20 text-amber-300 ring-1 ring-amber-500/40"
                          : "text-[#94A3B8] hover:text-[#F8FAFC]"
                      }`}
                    >
                      ควรปรับปรุง
                    </button>
                  </div>
                </div>
                <textarea
                  rows={2}
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  placeholder="พิมพ์รีวิวสั้นๆ เช่น ระบบเกมเพลย์ งานภาพ หรือความลื่นของ WebGL Demo..."
                  className="mt-3 w-full resize-none rounded-lg border border-[#232A38] bg-[#141821] px-3 py-2 text-sm text-[#F8FAFC] placeholder-[#94A3B8]/70 focus:border-[#D4AF37] focus:outline-none"
                />
                <div className="mt-2.5 flex justify-end">
                  <button
                    type="submit"
                    disabled={!reviewText.trim()}
                    className="rounded-lg bg-[#D4AF37] px-4 py-1.5 text-xs font-bold text-[#0B0D12] transition-colors hover:bg-[#E5C158] disabled:cursor-not-allowed disabled:bg-[#232A38] disabled:text-[#94A3B8]"
                  >
                    โพสต์รีวิว
                  </button>
                </div>
              </form>

              {/* Reviews List */}
              <div className="mt-5 space-y-4">
                {reviews.map((rev) => (
                  <article
                    key={rev.id}
                    className="rounded-xl border border-[#232A38] bg-[#0B0D12]/60 p-4"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#D4AF37]/35 bg-[#141821] text-xs font-bold text-[#D4AF37]">
                          {rev.avatarInitials}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-[#F8FAFC]">
                            {rev.author}
                          </p>
                          <p className="text-xs text-[#94A3B8]">
                            เล่นแล้ว {rev.hoursPlayed.toFixed(1)} ชม. • {rev.date}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                          rev.recommended
                            ? "bg-emerald-500/15 text-emerald-300"
                            : "bg-amber-500/15 text-amber-300"
                        }`}
                      >
                        {rev.recommended ? "แนะนำ" : "ควรปรับปรุง"}
                      </span>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-[#CBD5E1]">
                      {rev.comment}
                    </p>
                  </article>
                ))}
              </div>
            </section>
          </div>

          {/* RIGHT COLUMN (4 cols): Sticky Purchase / Action Box & Metadata */}
          <aside className="lg:col-span-4">
            <div className="sticky top-24 space-y-5">
              {/* Action Box */}
              <div className="overflow-hidden rounded-2xl border border-[#232A38] bg-[#141821] p-5 shadow-xl shadow-black/40">
                <div className="aspect-video w-full overflow-hidden rounded-xl border border-[#232A38] bg-[#0B0D12]">
                  <img
                    src={game.coverImage}
                    alt={game.title}
                    className="h-full w-full object-cover"
                  />
                </div>

                {/* Price Block */}
                <div className="mt-5 flex items-baseline justify-between">
                  <span className="text-xs font-medium text-[#94A3B8]">
                    ราคาจำหน่าย
                  </span>
                  <div className="flex items-center gap-2">
                    {discountPercent && (
                      <span className="rounded bg-[#D4AF37]/20 px-2 py-0.5 text-xs font-bold text-[#D4AF37]">
                        -{discountPercent}%
                      </span>
                    )}
                    {game.originalPriceTHB && (
                      <span className="text-sm text-[#94A3B8] line-through">
                        {formatPriceTHB(game.originalPriceTHB)}
                      </span>
                    )}
                    <span
                      className={`text-2xl font-bold ${
                        game.priceTHB === 0 ? "text-emerald-400" : "text-[#F8FAFC]"
                      }`}
                    >
                      {formatPriceTHB(game.priceTHB)}
                    </span>
                  </div>
                </div>

                {/* Action CTAs */}
                <div className="mt-5 space-y-3">
                  {owned ? (
                    <>
                      <div className="flex items-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-4 py-3 text-xs font-semibold text-emerald-300">
                        <CheckCircle2 className="h-4 w-4 shrink-0" />
                        <span>
                          อยู่ในคลังเกมของคุณแล้ว
                          {libraryEntry?.status === "pending_verification"
                            ? " (รอตรวจสลิป)"
                            : ""}
                        </span>
                      </div>

                      {game.platforms.includes("Windows") && (
                        <button
                          type="button"
                          onClick={handleDownloadClick}
                          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#D4AF37] px-4 py-3 text-sm font-bold text-[#0B0D12] transition-colors hover:bg-[#E5C158]"
                        >
                          <Download className="h-4 w-4" />
                          <span>ดาวน์โหลดตัวติดตั้ง ({game.fileSize})</span>
                        </button>
                      )}

                      <Link
                        href="/library"
                        className="flex w-full items-center justify-center rounded-xl border border-[#232A38] bg-[#0B0D12] px-4 py-2.5 text-sm font-medium text-[#F8FAFC] transition-colors hover:border-[#D4AF37]/60"
                      >
                        เปิดในคลังเกมของฉัน
                      </Link>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={handlePurchaseOrClaim}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#D4AF37] px-4 py-3.5 text-sm font-bold text-[#0B0D12] shadow-lg shadow-[#D4AF37]/20 transition-colors hover:bg-[#E5C158]"
                    >
                      <ShoppingBag className="h-4 w-4" />
                      <span>
                        {game.priceTHB === 0
                          ? "รับเกมฟรีเข้าคลังทันที"
                          : `ซื้อเกมด้วย PromptPay (${formatPriceTHB(game.priceTHB)})`}
                      </span>
                    </button>
                  )}

                  {game.hasWebGLDemo && (
                    <button
                      type="button"
                      onClick={() => openWebGLDemo(game)}
                      className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#D4AF37]/50 bg-[#D4AF37]/10 px-4 py-3 text-sm font-semibold text-[#D4AF37] transition-colors hover:bg-[#D4AF37]/20"
                    >
                      <Play className="h-4 w-4 fill-current" />
                      <span>เล่น Demo ทันทีบนเบราว์เซอร์ (WebGL)</span>
                    </button>
                  )}
                </div>

                {/* Metadata List */}
                <dl className="mt-6 space-y-3 border-t border-[#232A38] pt-5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-[#94A3B8]">ผู้พัฒนา (Developer)</dt>
                    <dd className="font-semibold text-[#F8FAFC]">{game.developer}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="flex items-center gap-1.5 text-[#94A3B8]">
                      <Calendar className="h-3.5 w-3.5" />
                      วันวางจำหน่าย
                    </dt>
                    <dd className="font-medium text-[#F8FAFC]">{game.releaseDate}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="flex items-center gap-1.5 text-[#94A3B8]">
                      <HardDrive className="h-3.5 w-3.5" />
                      ขนาดไฟล์
                    </dt>
                    <dd className="font-medium text-[#F8FAFC]">{game.fileSize}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-[#94A3B8]">แพลตฟอร์ม</dt>
                    <dd className="flex items-center gap-1.5 font-medium text-[#F8FAFC]">
                      {game.platforms.includes("Windows") && (
                        <span className="inline-flex items-center gap-1 rounded bg-[#0B0D12] px-2 py-0.5">
                          <Monitor className="h-3 w-3 text-[#94A3B8]" />
                          Windows
                        </span>
                      )}
                      {game.platforms.includes("WebGL") && (
                        <span className="inline-flex items-center gap-1 rounded bg-[#0B0D12] px-2 py-0.5 text-emerald-300">
                          <Globe className="h-3 w-3" />
                          WebGL
                        </span>
                      )}
                    </dd>
                  </div>
                </dl>

                <div className="mt-5 flex items-center gap-2 rounded-xl border border-[#232A38] bg-[#0B0D12]/80 px-3.5 py-2.5 text-[11px] text-[#94A3B8]">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-[#D4AF37]" />
                  <span>DRM-Free Installer • สนับสนุนนักพัฒนาไทยโดยตรง</span>
                </div>
              </div>

              {/* Related Games Mini List */}
              {relatedGames.length > 0 && (
                <div className="rounded-2xl border border-[#232A38] bg-[#141821] p-5">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
                    เกมอินดี้ไทยที่คุณอาจชอบ
                  </h3>
                  <div className="mt-3 space-y-3">
                    {relatedGames.map((rel) => (
                      <Link
                        key={rel.id}
                        href={`/games/${rel.slug}`}
                        className="group flex items-center gap-3 rounded-xl p-1.5 transition-colors hover:bg-[#1B2130]"
                      >
                        <img
                          src={rel.coverImage}
                          alt={rel.title}
                          className="aspect-video w-20 shrink-0 rounded-lg object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-[#F8FAFC] group-hover:text-[#D4AF37]">
                            {rel.title}
                          </p>
                          <p className="truncate text-xs text-[#94A3B8]">
                            {rel.developer}
                          </p>
                          <p
                            className={`mt-0.5 text-xs font-bold ${
                              rel.priceTHB === 0 ? "text-emerald-400" : "text-[#D4AF37]"
                            }`}
                          >
                            {formatPriceTHB(rel.priceTHB)}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
