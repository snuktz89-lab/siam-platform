"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Play,
  Plus,
  Check,
  Monitor,
  Globe,
  ExternalLink,
  Bookmark,
} from "lucide-react";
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
    isOwned,
    getLibraryEntry,
    addGameToLibrary,
    isWishlisted,
    toggleWishlist,
    showToast,
    user,
  } = useStore();

  const [selectedShotIdx, setSelectedShotIdx] = useState(0);
  const [reqTab, setReqTab] = useState<"minimum" | "recommended">("minimum");
  const [reviews, setReviews] = useState<GameReview[]>(game.reviews);
  const [reviewText, setReviewText] = useState("");
  const [reviewRecommended, setReviewRecommended] = useState(true);

  const owned = isOwned(game.id);
  const wishlisted = isWishlisted(game.slug) || isWishlisted(game.id);
  const isInDev =
    Boolean(game.isInDevelopment) || game.badges.includes("IN DEVELOPMENT");
  const hasPlayableUrl =
    Boolean(game.hasWebGLDemo) &&
    Boolean(game.webglDemoUrl) &&
    /^https?:\/\//i.test(game.webglDemoUrl ?? "");
  const libraryEntry = getLibraryEntry(game.id);
  const directExternalUrl =
    game.openExternal && hasPlayableUrl ? game.webglDemoUrl! : null;
  const activeShot = game.screenshots[selectedShotIdx] ?? {
    id: "cover",
    url: game.bannerImage,
    caption: game.tagline,
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = reviewText.trim();
    if (!trimmed) return;

    const nextReview: GameReview = {
      id: `rev-local-${Date.now()}`,
      author: user ? user.displayName : "ผู้เล่นทั่วไป",
      avatarInitials: user ? user.avatarInitials : "PL",
      rating: reviewRecommended ? 5 : 3,
      hoursPlayed: libraryEntry?.playtimeHours ?? 1.5,
      date: "เมื่อสักครู่",
      recommended: reviewRecommended,
      comment: trimmed,
    };

    setReviews((prev) => [nextReview, ...prev]);
    setReviewText("");
    showToast("โพสต์รีวิวเรียบร้อยแล้ว");
  };

  const currentReq = game.systemRequirements[reqTab];

  return (
    <div className="pb-12">
      {/* COMPACT BANNER HEADER */}
      <section className="relative overflow-hidden border-b border-[#27272A] bg-[#09090B]">
        <div className="pointer-events-none absolute inset-0">
          <img
            src={game.bannerImage}
            alt=""
            aria-hidden="true"
            className="h-full w-full scale-105 object-cover opacity-20 blur-xl"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#09090B]/60 via-[#09090B]/85 to-[#09090B]" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 pb-5 pt-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-[#A1A1AA] transition-colors hover:text-[#FAFAFA]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>หน้าแรก</span>
          </Link>

          <div className="mt-3 flex flex-col justify-between gap-2 md:flex-row md:items-end">
            <div>
              <div className="mb-2 flex flex-wrap gap-1">
                {game.badges.map((badge) => (
                  <GameBadgePill key={badge} badge={badge} size="sm" />
                ))}
                <span className="inline-flex items-center rounded-[2px] bg-[#121215] px-1.5 py-0.5 text-[10px] font-semibold leading-none text-[#FAFAFA]">
                  เล่นฟรีบนเว็บ
                </span>
                {game.hasInGamePurchases && (
                  <span className="inline-flex items-center rounded-[2px] bg-[#27272A] px-1.5 py-0.5 text-[10px] font-medium leading-none text-[#D4D4D8]">
                    มีการซื้อขายในเกม
                  </span>
                )}
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-[#FAFAFA] sm:text-3xl">
                {game.title}
              </h1>
              <p className="mt-0.5 text-sm text-[#A1A1AA]">
                {game.thaiTitle} · {game.developer} ({game.developerLocation})
              </p>
            </div>

            <div className="text-xs text-[#A1A1AA]">
              คะแนนรีวิว{" "}
              <strong className="font-bold text-[#FF5A1F]">
                {game.rating.toFixed(1)}/5.0
              </strong>{" "}
              ({game.reviewCount} รีวิว)
            </div>
          </div>
        </div>
      </section>

      {/* MAIN TWO-COLUMN LAYOUT */}
      <div className="mx-auto mt-6 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* LEFT COLUMN (8 cols) */}
          <div className="space-y-6 lg:col-span-8">
            {/* Screenshot Gallery */}
            <section aria-label="ภาพตัวอย่างเกม">
              <div className="relative aspect-video w-full overflow-hidden rounded-[2px] bg-[#121215]">
                <img
                  src={activeShot.url}
                  alt={activeShot.caption}
                  className="h-full w-full object-cover"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent px-4 pb-3 pt-10">
                  <p className="text-xs text-[#E4E4E7]">{activeShot.caption}</p>
                </div>

                {isInDev && !hasPlayableUrl ? (
                  <button
                    type="button"
                    onClick={() => toggleWishlist(game)}
                    className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-[2px] bg-[#F97316] px-3 py-1.5 text-xs font-bold text-[#09090B] hover:bg-[#EA580C]"
                  >
                    <Bookmark
                      className={`h-3.5 w-3.5 ${wishlisted ? "fill-current" : ""}`}
                    />
                    <span>
                      {wishlisted ? "อยู่ใน Wishlist" : "เพิ่มเข้า Wishlist"}
                    </span>
                  </button>
                ) : directExternalUrl ? (
                  <a
                    href={directExternalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-[2px] bg-[#F97316] px-3 py-1.5 text-xs font-bold text-[#09090B] hover:bg-[#EA580C]"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    <span>เล่นเลย (WebGL)</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => openWebGLDemo(game)}
                    className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-[2px] bg-[#F97316] px-3 py-1.5 text-xs font-bold text-[#09090B] hover:bg-[#EA580C]"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    <span>เล่นเลย (WebGL)</span>
                  </button>
                )}
              </div>

              {game.screenshots.length > 1 && (
                <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-4">
                  {game.screenshots.map((shot, idx) => {
                    const active = idx === selectedShotIdx;
                    return (
                      <button
                        key={shot.id}
                        type="button"
                        onClick={() => setSelectedShotIdx(idx)}
                        className={`relative aspect-video overflow-hidden rounded-[2px] transition-opacity ${
                          active
                            ? "ring-2 ring-[#FF5A1F]"
                            : "opacity-65 hover:opacity-100"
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

            {/* AI-Assisted Disclosure */}
            {game.isAIAssisted && game.aiDisclosure && (
              <section className="rounded-[2px] border-l-2 border-[#A1A1AA] bg-[#121215] p-4">
                <h2 className="text-xs font-bold uppercase tracking-wider text-[#FAFAFA]">
                  AI-Assisted Disclosure
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#A1A1AA]">
                  {game.aiDisclosure}
                </p>
              </section>
            )}

            {/* About */}
            <section className="rounded-[2px] bg-[#121215] p-5">
              <h2 className="text-sm font-bold uppercase tracking-wider text-[#FAFAFA]">
                เกี่ยวกับเกมนี้
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#D4D4D8]">
                {game.description}
              </p>

              <h3 className="mt-5 text-xs font-bold uppercase tracking-wider text-[#A1A1AA]">
                จุดเด่นภายในเกม
              </h3>
              <ul className="mt-2.5 space-y-2">
                {game.highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2 text-xs leading-relaxed text-[#D4D4D8] sm:text-sm"
                  >
                    <span className="mt-1.5 h-1 w-1 shrink-0 bg-[#FF5A1F]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* System Requirements */}
            <section className="rounded-[2px] bg-[#121215] p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#27272A] pb-3">
                <h2 className="text-sm font-bold uppercase tracking-wider text-[#FAFAFA]">
                  ความต้องการของระบบ (เบราว์เซอร์)
                </h2>

                <div className="inline-flex gap-1 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setReqTab("minimum")}
                    className={`rounded-[2px] px-2.5 py-1 transition-colors ${
                      reqTab === "minimum"
                        ? "bg-[#FF5A1F] text-[#09090B]"
                        : "bg-[#27272A] text-[#A1A1AA] hover:text-[#FAFAFA]"
                    }`}
                  >
                    ขั้นต่ำ
                  </button>
                  <button
                    type="button"
                    onClick={() => setReqTab("recommended")}
                    className={`rounded-[2px] px-2.5 py-1 transition-colors ${
                      reqTab === "recommended"
                        ? "bg-[#FF5A1F] text-[#09090B]"
                        : "bg-[#27272A] text-[#A1A1AA] hover:text-[#FAFAFA]"
                    }`}
                  >
                    แนะนำ
                  </button>
                </div>
              </div>

              <dl className="mt-4 grid grid-cols-1 gap-x-6 gap-y-3 text-xs sm:grid-cols-2">
                {[
                  { label: "เบราว์เซอร์ / OS", value: currentReq.os },
                  { label: "CPU", value: currentReq.processor },
                  { label: "RAM", value: currentReq.memory },
                  { label: "GPU", value: currentReq.graphics },
                  { label: "การติดตั้ง", value: currentReq.storage },
                ].map((spec) => (
                  <div key={spec.label} className="border-b border-[#27272A]/60 pb-2">
                    <dt className="text-[11px] text-[#A1A1AA]">{spec.label}</dt>
                    <dd className="mt-0.5 font-medium text-[#FAFAFA]">{spec.value}</dd>
                  </div>
                ))}
              </dl>
            </section>

            {/* Reviews */}
            <section className="rounded-[2px] bg-[#121215] p-5">
              <div className="flex items-center justify-between border-b border-[#27272A] pb-3">
                <h2 className="text-sm font-bold uppercase tracking-wider text-[#FAFAFA]">
                  รีวิวผู้เล่น ({reviews.length})
                </h2>
                <span className="text-xs font-semibold text-[#FF5A1F]">
                  {game.rating.toFixed(1)} / 5.0
                </span>
              </div>

              <form onSubmit={handleReviewSubmit} className="mt-4 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#A1A1AA]">เขียนรีวิวของคุณ</span>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => setReviewRecommended(true)}
                      className={`rounded-[2px] px-2.5 py-1 font-medium ${
                        reviewRecommended
                          ? "bg-[#27272A] text-[#FAFAFA]"
                          : "text-[#71717A] hover:text-[#FAFAFA]"
                      }`}
                    >
                      แนะนำ
                    </button>
                    <button
                      type="button"
                      onClick={() => setReviewRecommended(false)}
                      className={`rounded-[2px] px-2.5 py-1 font-medium ${
                        !reviewRecommended
                          ? "bg-[#27272A] text-[#FAFAFA]"
                          : "text-[#71717A] hover:text-[#FAFAFA]"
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
                  placeholder="แชร์ความเห็นเกี่ยวกับเกมเพลย์ งานภาพ หรือความลื่นบนเบราว์เซอร์..."
                  className="w-full resize-none rounded-[2px] border border-[#27272A] bg-[#09090B] px-3 py-2 text-xs text-[#FAFAFA] placeholder-[#71717A] focus:border-[#52525B] focus:outline-none"
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={!reviewText.trim()}
                    className="rounded-[2px] bg-[#FF5A1F] px-3.5 py-1.5 text-xs font-bold text-[#09090B] transition-colors hover:bg-[#E04810] disabled:cursor-not-allowed disabled:bg-[#27272A] disabled:text-[#71717A]"
                  >
                    โพสต์รีวิว
                  </button>
                </div>
              </form>

              <div className="mt-4 divide-y divide-[#27272A]/80">
                {reviews.map((rev) => (
                  <article key={rev.id} className="py-3.5 first:pt-2 last:pb-0">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-7 w-7 items-center justify-center rounded-[2px] bg-[#27272A] text-[11px] font-bold text-[#FAFAFA]">
                          {rev.avatarInitials}
                        </span>
                        <div>
                          <p className="text-xs font-semibold text-[#FAFAFA]">
                            {rev.author}
                          </p>
                          <p className="text-[11px] text-[#71717A]">
                            เล่นแล้ว {rev.hoursPlayed.toFixed(1)} ชม. · {rev.date}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`rounded-[2px] px-2 py-0.5 text-[11px] font-semibold ${
                          rev.recommended
                            ? "bg-[#27272A] text-[#FF5A1F]"
                            : "bg-[#27272A] text-[#A1A1AA]"
                        }`}
                      >
                        {rev.recommended ? "แนะนำ" : "ควรปรับปรุง"}
                      </span>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-[#D4D4D8] sm:text-sm">
                      {rev.comment}
                    </p>
                  </article>
                ))}
              </div>
            </section>
          </div>

          {/* RIGHT COLUMN (4 cols): Sticky Play Action Box */}
          <aside className="lg:col-span-4">
            <div className="sticky top-20 space-y-4">
              <div className="rounded-[2px] bg-[#121215] p-4">
                <div className="aspect-video w-full overflow-hidden rounded-[2px] bg-[#09090B]">
                  <img
                    src={game.coverImage}
                    alt={game.title}
                    className="h-full w-full object-cover"
                  />
                </div>

                {/* Free-to-Play / In-Game Purchases Status */}
                <div className="mt-4 flex flex-wrap items-center gap-1.5">
                  <span className="rounded-[2px] bg-[#09090B] px-2 py-1 text-xs font-bold text-[#FAFAFA]">
                    เล่นฟรีบนเว็บ
                  </span>
                  {game.hasInGamePurchases ? (
                    <span className="rounded-[2px] bg-[#27272A] px-2 py-1 text-xs font-medium text-[#D4D4D8]">
                      มีการซื้อขายในเกม
                    </span>
                  ) : (
                    <span className="rounded-[2px] bg-[#27272A]/70 px-2 py-1 text-xs font-medium text-[#A1A1AA]">
                      ฟรี 100% ไม่มีเติมเงิน
                    </span>
                  )}
                </div>

                {game.hasInGamePurchases && game.inGamePurchaseNote && (
                  <p className="mt-2 text-[11px] leading-relaxed text-[#A1A1AA]">
                    {game.inGamePurchaseNote}
                  </p>
                )}

                {/* Single Primary Play / Wishlist CTA + Secondary Action */}
                <div className="mt-4 space-y-2">
                  {isInDev ? (
                    <>
                      <button
                        type="button"
                        onClick={() => toggleWishlist(game)}
                        className={`flex w-full items-center justify-center gap-2 rounded-[2px] px-4 py-3 text-sm font-bold transition-colors ${
                          wishlisted
                            ? "bg-[#27272A] text-[#F97316] hover:bg-[#3F3F46]"
                            : "bg-[#F97316] text-[#09090B] hover:bg-[#EA580C]"
                        }`}
                      >
                        <Bookmark
                          className={`h-4 w-4 ${wishlisted ? "fill-current" : ""}`}
                        />
                        <span>
                          {wishlisted
                            ? "อยู่ใน Wishlist แล้ว"
                            : "เพิ่มเข้า Wishlist"}
                        </span>
                      </button>
                      {hasPlayableUrl &&
                        (directExternalUrl ? (
                          <a
                            href={directExternalUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex w-full items-center justify-center gap-2 rounded-[2px] bg-[#27272A] px-4 py-2.5 text-xs font-semibold text-[#FAFAFA] transition-colors hover:bg-[#3F3F46]"
                          >
                            <Play className="h-3.5 w-3.5 fill-current text-[#F97316]" />
                            <span>ลองเล่นตัวทดสอบ (WebGL)</span>
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        ) : (
                          <button
                            type="button"
                            onClick={() => openWebGLDemo(game)}
                            className="flex w-full items-center justify-center gap-2 rounded-[2px] bg-[#27272A] px-4 py-2.5 text-xs font-semibold text-[#FAFAFA] transition-colors hover:bg-[#3F3F46]"
                          >
                            <Play className="h-3.5 w-3.5 fill-current text-[#F97316]" />
                            <span>ลองเล่นตัวทดสอบ (WebGL)</span>
                          </button>
                        ))}
                    </>
                  ) : directExternalUrl ? (
                    <>
                      <a
                        href={directExternalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex w-full items-center justify-center gap-2 rounded-[2px] bg-[#F97316] px-4 py-3 text-sm font-bold text-[#09090B] transition-colors hover:bg-[#EA580C]"
                      >
                        <Play className="h-4 w-4 fill-current" />
                        <span>เล่นเลย (WebGL)</span>
                        <ExternalLink className="h-4 w-4" />
                      </a>
                      <p className="text-center text-[11px] text-[#A1A1AA]">
                        เปิดแท็บใหม่ตรงไปที่เซิร์ฟเวอร์นักพัฒนา (อัปเดตล่าสุดเสมอ)
                      </p>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => openWebGLDemo(game)}
                      className="flex w-full items-center justify-center gap-2 rounded-[2px] bg-[#F97316] px-4 py-3 text-sm font-bold text-[#09090B] transition-colors hover:bg-[#EA580C]"
                    >
                      <Play className="h-4 w-4 fill-current" />
                      <span>เข้าเล่นเกม (WebGL)</span>
                    </button>
                  )}

                  {owned ? (
                    <Link
                      href="/library"
                      className="flex w-full items-center justify-center gap-2 rounded-[2px] bg-[#27272A] px-4 py-2.5 text-xs font-semibold text-[#FAFAFA] transition-colors hover:bg-[#3F3F46]"
                    >
                      <Check className="h-3.5 w-3.5 text-[#FF5A1F]" />
                      <span>อยู่ในคลังเกมแล้ว · เปิดคลังเกม</span>
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => void addGameToLibrary(game)}
                      className="flex w-full items-center justify-center gap-2 rounded-[2px] bg-[#27272A] px-4 py-2.5 text-xs font-semibold text-[#FAFAFA] transition-colors hover:bg-[#3F3F46]"
                    >
                      <Plus className="h-3.5 w-3.5 text-[#FF5A1F]" />
                      <span>เพิ่มเข้าคลัง</span>
                    </button>
                  )}
                </div>

                {/* Metadata Table */}
                <dl className="mt-4 divide-y divide-[#27272A]/70 border-t border-[#27272A] text-xs">
                  <div className="flex justify-between py-2">
                    <dt className="text-[#A1A1AA]">ผู้พัฒนา</dt>
                    <dd className="font-medium text-[#FAFAFA]">{game.developer}</dd>
                  </div>
                  <div className="flex justify-between py-2">
                    <dt className="text-[#A1A1AA]">เปิดให้บริการ</dt>
                    <dd className="text-[#FAFAFA]">{game.releaseDate}</dd>
                  </div>
                  <div className="flex justify-between py-2">
                    <dt className="text-[#A1A1AA]">รูปแบบ</dt>
                    <dd className="text-[#FAFAFA]">{game.fileSize}</dd>
                  </div>
                  <div className="flex items-center justify-between py-2">
                    <dt className="text-[#A1A1AA]">แพลตฟอร์ม</dt>
                    <dd className="flex items-center gap-2 text-[#FAFAFA]">
                      {game.platforms.includes("WebGL") && (
                        <span className="inline-flex items-center gap-1 text-[11px]">
                          <Globe className="h-3 w-3 text-[#FF5A1F]" />
                          WebGL
                        </span>
                      )}
                      {game.platforms.includes("Windows") && (
                        <span className="inline-flex items-center gap-1 text-[11px]">
                          <Monitor className="h-3 w-3 text-[#A1A1AA]" />
                          Win
                        </span>
                      )}
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Related Games */}
              {relatedGames.length > 0 && (
                <div className="rounded-[2px] bg-[#121215] p-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#A1A1AA]">
                    เกมอื่นบนพอร์ทัล
                  </h3>
                  <div className="mt-3 space-y-2">
                    {relatedGames.map((rel) => (
                      <Link
                        key={rel.id}
                        href={`/games/${rel.slug}`}
                        className="group flex items-center gap-2.5 rounded-[2px] p-1 transition-colors hover:bg-[#1C1C20]"
                      >
                        <img
                          src={rel.coverImage}
                          alt={rel.title}
                          className="aspect-video w-20 shrink-0 rounded-[2px] object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-semibold text-[#FAFAFA] group-hover:text-[#FF5A1F]">
                            {rel.title}
                          </p>
                          <p className="truncate text-[11px] text-[#A1A1AA]">
                            {rel.developer}
                          </p>
                          <p className="mt-0.5 text-[11px] font-semibold text-[#FF5A1F]">
                            เล่นฟรีบนเว็บ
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
