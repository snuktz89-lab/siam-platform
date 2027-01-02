"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Play,
  Plus,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Check,
  SearchX,
  ExternalLink,
  Bookmark,
  Sparkles,
  Hammer,
  BookOpen,
} from "lucide-react";
import { CATEGORY_FILTERS, MOCK_GAMES } from "@/data/mockGames";
import { GameCard } from "@/components/GameCard";
import { GameBadgePill } from "@/components/GameBadgePill";
import { useStore } from "@/components/StoreProvider";
import type { Game, GameCategory } from "@/types/game";

const VALID_CATEGORIES = new Set<string>(CATEGORY_FILTERS.map((c) => c.id));

interface HomeClientProps {
  games?: Game[];
}

interface PreviewSlot {
  id: string;
  url: string;
  caption: string;
  objectPosition: string;
}

function buildFourPreviewSlots(game: Game): PreviewSlot[] {
  const uniqueShots: { url: string; caption: string }[] = [];
  const seen = new Set<string>();

  const pushUnique = (url: string | undefined, caption: string) => {
    const clean = url?.trim();
    if (!clean || seen.has(clean)) return;
    seen.add(clean);
    uniqueShots.push({ url: clean, caption });
  };

  pushUnique(game.bannerImage || game.coverImage, `${game.title} — ภาพปกหลัก`);
  for (const s of game.screenshots) {
    pushUnique(s.url, s.caption);
  }

  const cropAngles = [
    "center center",
    "left center",
    "right center",
    "center top",
  ];

  const slots: PreviewSlot[] = [];
  for (let i = 0; i < 4; i++) {
    const base = uniqueShots[i] ?? uniqueShots[i % uniqueShots.length];
    slots.push({
      id: `${game.id}-slot-${i}`,
      url: base?.url ?? game.coverImage,
      caption: base?.caption ?? game.title,
      objectPosition:
        i < uniqueShots.length ? "center center" : cropAngles[i] ?? "center center",
    });
  }
  return slots;
}

export function HomeClient({ games = MOCK_GAMES }: HomeClientProps) {
  const searchParams = useSearchParams();
  const {
    searchQuery,
    setSearchQuery,
    activeCategory,
    setActiveCategory,
    catalogGames,
    openWebGLDemo,
    isOwned,
    addGameToLibrary,
    isWishlisted,
    toggleWishlist,
  } = useStore();

  const urlCategory = searchParams.get("category");
  const urlQuery = searchParams.get("q");

  const activeGames = catalogGames.length > 0 ? catalogGames : games;
  const [heroIndex, setHeroIndex] = useState(0);
  const [hoveredPreviewIdx, setHoveredPreviewIdx] = useState<number | null>(null);

  // Featured Carousel Pool (prioritize isFeatured first, then fill up to 5 games)
  const featuredGames = useMemo(() => {
    const pinned = activeGames.filter((g) => g.isFeatured);
    const rest = activeGames.filter((g) => !g.isFeatured);
    return [...pinned, ...rest].slice(0, 5);
  }, [activeGames]);

  const safeHeroIndex =
    featuredGames.length > 0 ? heroIndex % featuredGames.length : 0;
  const currentHero = featuredGames[safeHeroIndex] ?? activeGames[0];

  const heroPreviewSlots = useMemo(
    () => (currentHero ? buildFourPreviewSlots(currentHero) : []),
    [currentHero]
  );

  // Reset hovered thumbnail when hero slide changes
  useEffect(() => {
    setHoveredPreviewIdx(null);
  }, [safeHeroIndex]);

  useEffect(() => {
    if (urlCategory === "Demo" || urlCategory === "Free") {
      setActiveCategory("Free");
    } else if (urlCategory && VALID_CATEGORIES.has(urlCategory)) {
      setActiveCategory(urlCategory as GameCategory);
    } else if (!urlCategory) {
      setActiveCategory("All");
    }
  }, [urlCategory, setActiveCategory]);

  useEffect(() => {
    if (urlQuery !== null) {
      setSearchQuery(urlQuery);
    }
  }, [urlQuery, setSearchQuery]);

  // Auto-advance carousel gently unless user is hovering a preview slot
  useEffect(() => {
    if (featuredGames.length <= 1 || hoveredPreviewIdx !== null) return;
    const timer = window.setInterval(() => {
      setHeroIndex((idx) => (idx + 1) % featuredGames.length);
    }, 9000);
    return () => window.clearInterval(timer);
  }, [featuredGames.length, hoveredPreviewIdx]);

  const handleCategoryClick = (category: GameCategory) => {
    setActiveCategory(category);
    const nextUrl =
      category === "All"
        ? "/"
        : category === "Free"
          ? "/?category=Demo"
          : `/?category=${encodeURIComponent(category)}`;
    window.history.replaceState(null, "", nextUrl);
  };

  // Partition into Playable Instant WebGL/AI vs In Development
  const playableGames = useMemo(
    () =>
      activeGames.filter(
        (g) => !g.isInDevelopment && !g.badges.includes("IN DEVELOPMENT")
      ),
    [activeGames]
  );

  const inDevGames = useMemo(
    () =>
      activeGames.filter(
        (g) => g.isInDevelopment || g.badges.includes("IN DEVELOPMENT")
      ),
    [activeGames]
  );

  const filteredGames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return activeGames.filter((game) => {
      let matchesCategory = true;
      if (activeCategory === "In Development") {
        matchesCategory =
          Boolean(game.isInDevelopment) ||
          game.badges.includes("IN DEVELOPMENT") ||
          game.categories.includes("In Development");
      } else if (activeCategory === "AI-Assisted") {
        matchesCategory =
          Boolean(game.isAIAssisted) ||
          game.badges.includes("AI-ASSISTED") ||
          game.categories.includes("AI-Assisted");
      } else if (activeCategory !== "All") {
        matchesCategory = game.categories.includes(activeCategory);
      }

      const matchesSearch =
        !q ||
        game.title.toLowerCase().includes(q) ||
        game.thaiTitle.toLowerCase().includes(q) ||
        game.developer.toLowerCase().includes(q) ||
        game.tagline.toLowerCase().includes(q) ||
        game.badges.some((b) => b.toLowerCase().includes(q));

      return matchesCategory && matchesSearch;
    });
  }, [activeGames, activeCategory, searchQuery]);

  if (!currentHero) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 text-center text-sm text-[#A1A1AA]">
        ยังไม่มีรายการเกมในระบบ
      </div>
    );
  }

  const heroOwned = isOwned(currentHero.id);
  const heroWishlisted =
    isWishlisted(currentHero.slug) || isWishlisted(currentHero.id);
  const heroIsInDev =
    Boolean(currentHero.isInDevelopment) ||
    currentHero.badges.includes("IN DEVELOPMENT");
  const heroExternalUrl =
    currentHero.openExternal &&
    currentHero.webglDemoUrl &&
    /^https?:\/\//i.test(currentHero.webglDemoUrl)
      ? currentHero.webglDemoUrl
      : null;

  const displayedMainPreview =
    hoveredPreviewIdx !== null && heroPreviewSlots[hoveredPreviewIdx]
      ? heroPreviewSlots[hoveredPreviewIdx]
      : {
          url: currentHero.bannerImage || currentHero.coverImage,
          caption: currentHero.title,
          objectPosition: "center center",
        };

  const isFilteredView =
    activeCategory !== "All" || searchQuery.trim().length > 0;

  return (
    <div className="mx-auto max-w-7xl px-4 pb-12 pt-5 sm:px-6 lg:px-8">
      {/* ================================================================= */}
      {/* 1. FEATURED & RECOMMENDED — STEAM-STYLE 2-COLUMN HERO CAROUSEL   */}
      {/* ================================================================= */}
      <section aria-label="แนะนำและเกมเด่น">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="h-4 w-1 bg-[#F97316]" />
            <h1 className="text-sm font-bold uppercase tracking-wider text-[#FAFAFA] sm:text-base">
              แนะนำและเกมเด่น
            </h1>
            <span className="hidden text-xs font-medium uppercase tracking-widest text-[#71717A] sm:inline">
              Featured &amp; Recommended
            </span>
          </div>

          {featuredGames.length > 1 && (
            <div className="flex items-center gap-1.5">
              <span className="mr-1 font-mono text-[11px] tabular-nums text-[#71717A]">
                {safeHeroIndex + 1} / {featuredGames.length}
              </span>
              <button
                type="button"
                aria-label="เกมเด่นก่อนหน้า"
                onClick={() =>
                  setHeroIndex(
                    (i) => (i - 1 + featuredGames.length) % featuredGames.length
                  )
                }
                className="flex h-7 w-7 items-center justify-center rounded-[2px] border border-[#27272A] bg-[#121215] text-[#FAFAFA] transition-colors hover:border-[#F97316] hover:text-[#F97316]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="เกมเด่นถัดไป"
                onClick={() =>
                  setHeroIndex((i) => (i + 1) % featuredGames.length)
                }
                className="flex h-7 w-7 items-center justify-center rounded-[2px] border border-[#27272A] bg-[#121215] text-[#FAFAFA] transition-colors hover:border-[#F97316] hover:text-[#F97316]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>

        {/* Steam Split Stage: Left 16:9 Key Art | Right Info + 4 Mini Previews */}
        <div className="grid grid-cols-1 overflow-hidden rounded-[2px] border border-[#27272A] bg-[#121215] shadow-2xl shadow-black/60 lg:grid-cols-12">
          {/* LEFT: Main 16:9 Hero Artwork */}
          <div className="group relative bg-[#09090B] lg:col-span-7 xl:col-span-8">
            <Link
              href={`/games/${currentHero.slug}`}
              className="relative block aspect-video h-full w-full overflow-hidden"
            >
              <img
                key={`${currentHero.id}-${displayedMainPreview.url}-${displayedMainPreview.objectPosition}`}
                src={displayedMainPreview.url}
                alt={`${currentHero.title} — ${currentHero.thaiTitle}`}
                style={{ objectPosition: displayedMainPreview.objectPosition }}
                className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.015]"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09090B]/70 via-transparent to-transparent" />

              {/* Subtle Top-Left Feature Stamp */}
              <div className="pointer-events-none absolute left-3 top-3 flex items-center gap-1.5">
                <span className="rounded-[2px] bg-[#F97316] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#09090B]">
                  FEATURED
                </span>
                {heroIsInDev ? (
                  <span className="rounded-[2px] bg-[#09090B]/90 px-2 py-0.5 text-[10px] font-semibold text-[#F97316]">
                    อยู่ระหว่างพัฒนา
                  </span>
                ) : (
                  <span className="rounded-[2px] bg-[#09090B]/90 px-2 py-0.5 text-[10px] font-semibold text-[#FAFAFA]">
                    เล่นฟรีบนเว็บทันที
                  </span>
                )}
              </div>
            </Link>

            {/* Left/Right Steam Edge Arrows (Desktop) */}
            {featuredGames.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="ก่อนหน้า"
                  onClick={() =>
                    setHeroIndex(
                      (i) => (i - 1 + featuredGames.length) % featuredGames.length
                    )
                  }
                  className="absolute left-2 top-1/2 hidden h-12 w-8 -translate-y-1/2 items-center justify-center rounded-[2px] bg-[#09090B]/75 text-[#FAFAFA] transition-colors hover:bg-[#F97316] hover:text-[#09090B] lg:flex"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  aria-label="ถัดไป"
                  onClick={() =>
                    setHeroIndex((i) => (i + 1) % featuredGames.length)
                  }
                  className="absolute right-2 top-1/2 hidden h-12 w-8 -translate-y-1/2 items-center justify-center rounded-[2px] bg-[#09090B]/75 text-[#FAFAFA] transition-colors hover:bg-[#F97316] hover:text-[#09090B] lg:flex"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}
          </div>

          {/* RIGHT: Steam Details Panel (Title, Short Desc, 4 Previews, Tags, CTAs) */}
          <div className="flex flex-col justify-between border-t border-[#27272A] bg-[#121215] p-4 sm:p-5 lg:col-span-5 lg:border-l lg:border-t-0 xl:col-span-4">
            <div>
              {/* Title + Developer */}
              <Link
                href={`/games/${currentHero.slug}`}
                className="group/title block"
              >
                <h2 className="line-clamp-1 text-xl font-bold tracking-tight text-[#FAFAFA] transition-colors group-hover/title:text-[#F97316] sm:text-2xl">
                  {currentHero.title}
                </h2>
                <p className="mt-0.5 line-clamp-1 text-xs text-[#A1A1AA]">
                  {currentHero.developer}
                  {currentHero.thaiTitle &&
                  currentHero.thaiTitle !== currentHero.title
                    ? ` · ${currentHero.thaiTitle}`
                    : ""}
                </p>
              </Link>

              {/* Short Description */}
              <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#D4D4D8]">
                {currentHero.tagline}
              </p>

              {/* 4-Slot Steam Mini Preview Grid (Hover to Preview on Left Stage) */}
              <div className="mt-3.5 grid grid-cols-2 gap-1.5">
                {heroPreviewSlots.map((slot, idx) => {
                  const isHovered = hoveredPreviewIdx === idx;
                  return (
                    <button
                      key={slot.id}
                      type="button"
                      onMouseEnter={() => setHoveredPreviewIdx(idx)}
                      onMouseLeave={() => setHoveredPreviewIdx(null)}
                      onFocus={() => setHoveredPreviewIdx(idx)}
                      onBlur={() => setHoveredPreviewIdx(null)}
                      onClick={() => setHoveredPreviewIdx(idx)}
                      aria-label={`พรีวิวภาพที่ ${idx + 1} ของ ${currentHero.title}`}
                      className={`relative aspect-video overflow-hidden rounded-[2px] border bg-[#09090B] transition-all ${
                        isHovered
                          ? "border-[#F97316] opacity-100"
                          : "border-[#27272A] opacity-80 hover:opacity-100"
                      }`}
                    >
                      <img
                        src={slot.url}
                        alt=""
                        aria-hidden="true"
                        style={{ objectPosition: slot.objectPosition }}
                        className="h-full w-full object-cover"
                      />
                    </button>
                  );
                })}
              </div>

              {/* Tags Row */}
              <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
                {currentHero.badges.map((badge) => (
                  <GameBadgePill key={badge} badge={badge} size="sm" />
                ))}
                {!heroIsInDev && (
                  <span className="inline-flex items-center rounded-[2px] bg-[#09090B] px-1.5 py-0.5 text-[10px] font-semibold text-[#FAFAFA]">
                    เล่นฟรีบนเว็บ
                  </span>
                )}
              </div>
            </div>

            {/* Bottom CTA Row */}
            <div className="mt-4 space-y-2 border-t border-[#27272A] pt-3.5">
              <div className="flex flex-wrap items-center gap-2">
                {heroIsInDev ? (
                  <button
                    type="button"
                    onClick={() => toggleWishlist(currentHero)}
                    className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-[2px] px-4 py-2.5 text-xs font-bold transition-colors ${
                      heroWishlisted
                        ? "bg-[#27272A] text-[#F97316] hover:bg-[#3F3F46]"
                        : "bg-[#F97316] text-[#09090B] hover:bg-[#EA580C]"
                    }`}
                  >
                    <Bookmark
                      className={`h-3.5 w-3.5 ${heroWishlisted ? "fill-current" : ""}`}
                    />
                    <span>
                      {heroWishlisted ? "อยู่ใน Wishlist แล้ว" : "เพิ่มเข้า Wishlist"}
                    </span>
                  </button>
                ) : heroExternalUrl ? (
                  <a
                    href={heroExternalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-[2px] bg-[#F97316] px-4 py-2.5 text-xs font-bold text-[#09090B] transition-colors hover:bg-[#EA580C]"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    <span>เล่นเลย</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => openWebGLDemo(currentHero)}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-[2px] bg-[#F97316] px-4 py-2.5 text-xs font-bold text-[#09090B] transition-colors hover:bg-[#EA580C]"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    <span>เล่นเลย</span>
                  </button>
                )}

                {!heroIsInDev &&
                  (heroOwned ? (
                    <Link
                      href="/library"
                      className="inline-flex items-center justify-center gap-1.5 rounded-[2px] bg-[#27272A] px-3.5 py-2.5 text-xs font-semibold text-[#FAFAFA] transition-colors hover:bg-[#3F3F46]"
                    >
                      <Check className="h-3.5 w-3.5 text-[#F97316]" />
                      <span>ในคลังแล้ว</span>
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => void addGameToLibrary(currentHero)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-[2px] bg-[#27272A] px-3.5 py-2.5 text-xs font-semibold text-[#FAFAFA] transition-colors hover:bg-[#3F3F46]"
                    >
                      <Plus className="h-3.5 w-3.5 text-[#F97316]" />
                      <span>เพิ่มเข้าคลัง</span>
                    </button>
                  ))}
              </div>

              <div className="flex items-center justify-between text-[11px] text-[#A1A1AA]">
                <span>
                  {heroExternalUrl
                    ? "เปิดแท็บใหม่ตรงไปเซิร์ฟเวอร์ผู้พัฒนา"
                    : heroIsInDev
                      ? "ติดตามความคืบหน้าช่วงพัฒนา"
                      : "WebGL Instant Play · ไม่ต้องติดตั้ง"}
                </span>
                <Link
                  href={`/games/${currentHero.slug}`}
                  className="inline-flex items-center gap-1 font-semibold text-[#FAFAFA] transition-colors hover:text-[#F97316]"
                >
                  <span>รายละเอียด</span>
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Steam-style Horizontal Slide Selector Bars */}
        {featuredGames.length > 1 && (
          <div className="mt-3 flex items-center justify-center gap-1.5">
            {featuredGames.map((g, idx) => {
              const active = idx === safeHeroIndex;
              return (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setHeroIndex(idx)}
                  title={g.title}
                  aria-label={`ดูเกมเด่น: ${g.title}`}
                  className={`h-2 rounded-[1px] transition-all ${
                    active
                      ? "w-8 bg-[#F97316]"
                      : "w-4 bg-[#27272A] hover:bg-[#52525B]"
                  }`}
                />
              );
            })}
          </div>
        )}
      </section>

      {/* ================================================================= */}
      {/* 2. CATEGORY FILTER BAR                                            */}
      {/* ================================================================= */}
      <section className="mt-8" aria-label="ตัวกรองหมวดหมู่เกม">
        <div className="flex flex-col gap-3 border-b border-[#27272A] pb-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto">
            {CATEGORY_FILTERS.map((cat) => {
              const active = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleCategoryClick(cat.id)}
                  className={`shrink-0 rounded-[2px] px-3 py-1.5 text-xs font-semibold transition-colors duration-75 ${
                    active
                      ? "bg-[#F97316] text-[#09090B]"
                      : "bg-[#121215] text-[#A1A1AA] hover:bg-[#1F1F23] hover:text-[#FAFAFA]"
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          <p className="shrink-0 text-xs tabular-nums text-[#A1A1AA]">
            ทั้งหมด {activeGames.length} เกมบนพอร์ทัล
          </p>
        </div>

        {/* Active Search Indicator */}
        {searchQuery.trim() && (
          <div className="mt-3 flex items-center justify-between rounded-[2px] border border-[#27272A] bg-[#121215] px-3.5 py-2 text-xs">
            <span className="text-[#A1A1AA]">
              ผลการค้นหา:{" "}
              <strong className="text-[#FAFAFA]">&ldquo;{searchQuery}&rdquo;</strong>{" "}
              ({filteredGames.length} เกม)
            </span>
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="font-semibold text-[#F97316] hover:underline"
            >
              ล้างคำค้นหา
            </button>
          </div>
        )}
      </section>

      {/* ================================================================= */}
      {/* 3. FILTERED VIEW OR CURATED STEAM STOREFRONT SECTIONS             */}
      {/* ================================================================= */}
      {isFilteredView ? (
        <section className="mt-6" aria-label="ผลลัพธ์เกมตามหมวดหมู่">
          {filteredGames.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredGames.map((game) => (
                <GameCard key={game.id} game={game} />
              ))}
            </div>
          ) : (
            <div className="mt-4 flex flex-col items-center justify-center rounded-[2px] border border-[#27272A] bg-[#121215] px-6 py-12 text-center">
              <SearchX className="h-8 w-8 text-[#A1A1AA]" />
              <p className="mt-2.5 text-sm font-semibold text-[#FAFAFA]">
                ไม่พบเกมที่ตรงกับเงื่อนไข
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  handleCategoryClick("All");
                }}
                className="mt-4 rounded-[2px] bg-[#F97316] px-4 py-2 text-xs font-bold text-[#09090B] hover:bg-[#EA580C]"
              >
                แสดงเกมทั้งหมด
              </button>
            </div>
          )}
        </section>
      ) : (
        <>
          {/* SECTION A: เกม AI & เกมเว็บ (เล่นได้ทันที) */}
          <section className="mt-8" aria-label="เกม AI และเกมเว็บ เล่นได้ทันที">
            <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
              <div>
                <div className="flex items-center gap-2">
                  <span className="h-4 w-1 bg-[#F97316]" />
                  <Sparkles className="h-4 w-4 text-[#F97316]" />
                  <h2 className="text-base font-bold tracking-tight text-[#FAFAFA] sm:text-lg">
                    เกม AI &amp; เกมเว็บ (เล่นได้ทันที)
                  </h2>
                </div>
                <p className="mt-1 text-xs text-[#A1A1AA]">
                  กดเข้าเล่นบนเบราว์เซอร์ได้ทันทีผ่าน WebGL — ฟรี 100% ไม่ต้องดาวน์โหลดหรือติดตั้ง
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleCategoryClick("WebGL Demo")}
                className="inline-flex shrink-0 items-center gap-1 self-start text-xs font-semibold text-[#F97316] hover:underline sm:self-auto"
              >
                <span>ดูทั้งหมด ({playableGames.length})</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {playableGames.map((game) => (
                <GameCard key={game.id} game={game} variant="playable" />
              ))}
            </div>
          </section>

          {/* SECTION B: อยู่ระหว่างพัฒนา (In Development) */}
          <section
            id="in-development-section"
            className="mt-12 scroll-mt-28 rounded-[2px] border border-[#27272A] bg-[#0D0D11] p-5 sm:p-6"
            aria-label="อยู่ระหว่างพัฒนา"
          >
            <div className="mb-4 flex flex-col justify-between gap-2 border-b border-[#27272A] pb-3.5 sm:flex-row sm:items-end">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="h-4 w-1 bg-[#F97316]" />
                  <Hammer className="h-4 w-4 text-[#F97316]" />
                  <h2 className="text-base font-bold tracking-tight text-[#FAFAFA] sm:text-lg">
                    อยู่ระหว่างพัฒนา (In Development)
                  </h2>
                  <span className="rounded-[2px] border border-[#F97316]/50 bg-[#F97316]/15 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#F97316]">
                    IN DEVELOPMENT
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#A1A1AA]">
                  โปรเจกต์เกมอินดี้ไทยที่กำลังพัฒนาอย่างต่อเนื่อง กดเพิ่มเข้า Wishlist เพื่อติดตามวันเปิดตัวและอัปเดตล่าสุด
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleCategoryClick("In Development")}
                className="inline-flex shrink-0 items-center gap-1 self-start text-xs font-semibold text-[#F97316] hover:underline sm:self-auto"
              >
                <span>ดูหมวดนี้ทั้งหมด ({inDevGames.length})</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {inDevGames.length > 0 ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {inDevGames.map((game) => (
                  <GameCard
                    key={game.id}
                    game={game}
                    variant="in-development"
                  />
                ))}
              </div>
            ) : (
              <p className="py-6 text-center text-xs text-[#71717A]">
                ยังไม่มีโปรเจกต์ในหมวดอยู่ระหว่างพัฒนา
              </p>
            )}
          </section>
        </>
      )}

      {/* ================================================================= */}
      {/* 4. COMPACT DEVELOPER CALLOUT STRIP                                */}
      {/* ================================================================= */}
      <section className="mt-10 flex flex-col items-start justify-between gap-4 rounded-[2px] border border-[#27272A] border-l-2 border-l-[#F97316] bg-[#121215] p-5 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-base font-bold text-[#FAFAFA] sm:text-lg">
            นำเกม WebGL หรือโปรเจกต์ที่กำลังพัฒนาขึ้น{" "}
            <span className="text-[#F97316]">SIAM</span> — ฟรีค่าแรกเข้า 0 บาท
          </h2>
          <p className="mt-1 text-xs text-[#A1A1AA] sm:text-sm">
            ให้ผู้เล่นไทยกดเข้าเล่นบนเบราว์เซอร์ได้ทันที หรือเปิดหน้าโปรเจกต์เก็บ Wishlist (0% GP ช่วงเปิดตัว)
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/under-construction?feature=คู่มือนักพัฒนาและ SDK"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-[2px] border border-[#27272A] bg-[#09090B] px-3.5 py-2.5 text-xs font-semibold text-[#FAFAFA] transition-colors hover:border-[#F97316]/60 hover:text-[#F97316]"
          >
            <BookOpen className="h-3.5 w-3.5 text-[#F97316]" />
            <span>คู่มือนักพัฒนา</span>
          </Link>
          <Link
            href="/submit"
            className="inline-flex shrink-0 items-center rounded-[2px] bg-[#F97316] px-4 py-2.5 text-xs font-bold text-[#09090B] transition-colors hover:bg-[#EA580C] sm:text-sm"
          >
            ส่งเกมขึ้นพอร์ทัล
          </Link>
        </div>
      </section>
    </div>
  );
}
