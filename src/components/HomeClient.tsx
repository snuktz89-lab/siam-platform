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
  } = useStore();

  const urlCategory = searchParams.get("category");
  const urlQuery = searchParams.get("q");

  const activeGames = catalogGames.length > 0 ? catalogGames : games;
  const [heroIndex, setHeroIndex] = useState(0);

  const featuredGames = useMemo(() => {
    const featured = activeGames.filter((g) => g.isFeatured);
    return featured.length > 0 ? featured.slice(0, 4) : activeGames.slice(0, 4);
  }, [activeGames]);
  const currentHero = featuredGames[heroIndex] ?? featuredGames[0] ?? activeGames[0];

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

  useEffect(() => {
    if (featuredGames.length <= 1) return;
    const timer = window.setInterval(() => {
      setHeroIndex((idx) => (idx + 1) % featuredGames.length);
    }, 9000);
    return () => window.clearInterval(timer);
  }, [featuredGames.length]);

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

  const filteredGames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return activeGames.filter((game) => {
      const matchesCategory =
        activeCategory === "All" ||
        game.categories.includes(activeCategory);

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

  const heroOwned = isOwned(currentHero.id);

  return (
    <div className="mx-auto max-w-7xl px-4 pb-8 pt-4 sm:px-6 lg:px-8">
      {/* HERO CAROUSEL / FEATURED STAGE */}
      <section aria-label="เกมแนะนำ" className="relative">
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
          {/* Main 16:9 Key Art Stage */}
          <div className="group relative overflow-hidden rounded-[2px] bg-[#121215] lg:col-span-9">
            <div className="relative aspect-[16/10] w-full sm:aspect-video">
              <img
                key={currentHero.id}
                src={currentHero.bannerImage}
                alt={`${currentHero.title} — ${currentHero.thaiTitle}`}
                className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.015]"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09090B] via-[#09090B]/50 to-transparent" />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#09090B]/88 via-[#09090B]/30 to-transparent" />

              {/* Mobile Carousel Controls */}
              <div className="absolute right-3 top-3 flex items-center gap-1 lg:hidden">
                <button
                  type="button"
                  aria-label="ก่อนหน้า"
                  onClick={() =>
                    setHeroIndex(
                      (i) => (i - 1 + featuredGames.length) % featuredGames.length
                    )
                  }
                  className="flex h-7 w-7 items-center justify-center rounded-[2px] bg-[#09090B]/85 text-[#FAFAFA] hover:bg-[#27272A]"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label="ถัดไป"
                  onClick={() =>
                    setHeroIndex((i) => (i + 1) % featuredGames.length)
                  }
                  className="flex h-7 w-7 items-center justify-center rounded-[2px] bg-[#09090B]/85 text-[#FAFAFA] hover:bg-[#27272A]"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              {/* Bottom Hero Info Overlay */}
              <div className="absolute inset-x-4 bottom-4 sm:inset-x-6 sm:bottom-6">
                <div className="mb-2 flex flex-wrap items-center gap-1.5">
                  {currentHero.badges.map((badge) => (
                    <GameBadgePill key={badge} badge={badge} size="sm" />
                  ))}
                  <span className="inline-flex items-center rounded-[2px] bg-[#09090B]/88 px-1.5 py-0.5 text-[10px] font-semibold leading-none text-[#FAFAFA]">
                    เล่นฟรีบนเว็บ
                  </span>
                  {currentHero.hasInGamePurchases && (
                    <span className="inline-flex items-center rounded-[2px] bg-[#27272A]/90 px-1.5 py-0.5 text-[10px] font-medium leading-none text-[#D4D4D8]">
                      มีการซื้อขายในเกม
                    </span>
                  )}
                </div>

                <Link href={`/games/${currentHero.slug}`} className="group/title block">
                  <h1 className="text-2xl font-bold tracking-tight text-[#FAFAFA] transition-colors group-hover/title:text-[#FF5A1F] sm:text-4xl">
                    {currentHero.title}
                  </h1>
                  <p className="mt-0.5 text-xs font-medium text-[#A1A1AA] sm:text-sm">
                    {currentHero.thaiTitle} · {currentHero.developer}
                  </p>
                </Link>

                <p className="mt-2 hidden max-w-xl text-xs leading-relaxed text-[#D4D4D8] sm:line-clamp-2 sm:block sm:text-sm">
                  {currentHero.tagline}
                </p>

                {/* Primary & Secondary CTAs (WebGL Free-to-Play Portal) */}
                <div className="mt-3.5 flex flex-wrap items-center gap-2 sm:mt-4">
                  {currentHero.openExternal &&
                  currentHero.webglDemoUrl &&
                  /^https?:\/\//i.test(currentHero.webglDemoUrl) ? (
                    <a
                      href={currentHero.webglDemoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-[2px] bg-[#FF5A1F] px-5 py-2.5 text-xs font-bold text-[#09090B] transition-colors hover:bg-[#E04810] sm:px-6 sm:text-sm"
                    >
                      <Play className="h-3.5 w-3.5 fill-current" />
                      <span>เล่นเลย (WebGL)</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => openWebGLDemo(currentHero)}
                      className="inline-flex items-center gap-1.5 rounded-[2px] bg-[#FF5A1F] px-5 py-2.5 text-xs font-bold text-[#09090B] transition-colors hover:bg-[#E04810] sm:px-6 sm:text-sm"
                    >
                      <Play className="h-3.5 w-3.5 fill-current" />
                      <span>เล่นเลย (WebGL)</span>
                    </button>
                  )}

                  {heroOwned ? (
                    <Link
                      href="/library"
                      className="inline-flex items-center gap-1.5 rounded-[2px] bg-[#27272A] px-4 py-2.5 text-xs font-semibold text-[#FAFAFA] transition-colors hover:bg-[#3F3F46] sm:text-sm"
                    >
                      <Check className="h-3.5 w-3.5 text-[#FF5A1F]" />
                      <span>อยู่ในคลังแล้ว</span>
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => void addGameToLibrary(currentHero)}
                      className="inline-flex items-center gap-1.5 rounded-[2px] bg-[#121215]/90 px-4 py-2.5 text-xs font-semibold text-[#FAFAFA] transition-colors hover:bg-[#27272A] sm:text-sm"
                    >
                      <Plus className="h-3.5 w-3.5 text-[#FF5A1F]" />
                      <span>เพิ่มเข้าคลัง</span>
                    </button>
                  )}

                  <Link
                    href={`/games/${currentHero.slug}`}
                    className="inline-flex items-center gap-1 px-2 py-2 text-xs font-medium text-[#A1A1AA] transition-colors hover:text-[#FAFAFA]"
                  >
                    <span>รายละเอียด</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Right Rail: Utilitarian Portal Switcher (Desktop) */}
          <div className="hidden flex-col gap-2 lg:col-span-3 lg:flex">
            {featuredGames.map((game, idx) => {
              const active = idx === heroIndex;
              return (
                <button
                  key={game.id}
                  type="button"
                  onClick={() => setHeroIndex(idx)}
                  className={`group flex flex-1 items-center gap-2.5 rounded-[2px] border-l-2 p-2 text-left transition-colors ${
                    active
                      ? "border-[#FF5A1F] bg-[#18181C]"
                      : "border-transparent bg-[#121215] hover:bg-[#18181C]"
                  }`}
                >
                  <div className="aspect-video w-24 shrink-0 overflow-hidden rounded-[2px] bg-[#09090B]">
                    <img
                      src={game.coverImage}
                      alt={game.title}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p
                      className={`truncate text-xs font-semibold sm:text-sm ${
                        active ? "text-[#FAFAFA]" : "text-[#D4D4D8]"
                      }`}
                    >
                      {game.title}
                    </p>
                    <p className="mt-0.5 truncate text-[11px] text-[#A1A1AA]">
                      {game.developer}
                    </p>
                    <p className="mt-1 text-[11px] font-semibold text-[#FF5A1F]">
                      เล่นฟรีบนเว็บ
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* FILTER BAR & CATALOG GRID */}
      <section className="mt-8" aria-label="รายการเกมทั้งหมด">
        <div className="flex flex-col gap-3 border-b border-[#27272A] pb-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="no-scrollbar flex items-center gap-1 overflow-x-auto">
            {CATEGORY_FILTERS.map((cat) => {
              const active = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleCategoryClick(cat.id)}
                  className={`shrink-0 rounded-[2px] px-3 py-1.5 text-xs font-semibold transition-colors duration-75 ${
                    active
                      ? "bg-[#FF5A1F] text-[#09090B]"
                      : "bg-[#121215] text-[#A1A1AA] hover:bg-[#1F1F23] hover:text-[#FAFAFA]"
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          <p className="shrink-0 text-xs tabular-nums text-[#A1A1AA]">
            {filteredGames.length} / {activeGames.length} เกม
          </p>
        </div>

        {/* Active Search Indicator */}
        {searchQuery.trim() && (
          <div className="mt-3 flex items-center justify-between rounded-[2px] bg-[#121215] px-3 py-2 text-xs">
            <span className="text-[#A1A1AA]">
              คำค้นหา:{" "}
              <strong className="text-[#FAFAFA]">&ldquo;{searchQuery}&rdquo;</strong>
            </span>
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="font-medium text-[#A1A1AA] underline hover:text-[#FAFAFA]"
            >
              ล้าง
            </button>
          </div>
        )}

        {/* GAME GRID */}
        {filteredGames.length > 0 ? (
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredGames.map((game) => (
              <GameCard key={game.id} game={game} />
            ))}
          </div>
        ) : (
          <div className="mt-6 flex flex-col items-center justify-center rounded-[2px] bg-[#121215] px-6 py-12 text-center">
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
              className="mt-4 rounded-[2px] bg-[#FF5A1F] px-4 py-2 text-xs font-bold text-[#09090B] hover:bg-[#E04810]"
            >
              แสดงเกมทั้งหมด
            </button>
          </div>
        )}
      </section>

      {/* COMPACT DEVELOPER CALLOUT STRIP */}
      <section className="mt-10 flex flex-col items-start justify-between gap-4 rounded-[2px] border-l-2 border-[#FF5A1F] bg-[#121215] p-5 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-base font-bold text-[#FAFAFA] sm:text-lg">
            นำเกม WebGL ของคุณขึ้นพอร์ทัล <span className="text-[#FF5A1F]">SIAM</span> — ฟรีค่าแรกเข้า 0 บาท
          </h2>
          <p className="mt-1 text-xs text-[#A1A1AA] sm:text-sm">
            ให้ผู้เล่นไทยกดเข้าเล่นบนเบราว์เซอร์ได้ทันที รองรับเกมฟรี 100% และเกมที่มีการซื้อขายในเกม (0% GP ช่วงเปิดตัว)
          </p>
        </div>
        <Link
          href="/submit"
          className="inline-flex shrink-0 items-center rounded-[2px] bg-[#FF5A1F] px-4 py-2.5 text-xs font-bold text-[#09090B] transition-colors hover:bg-[#E04810] sm:text-sm"
        >
          ส่งเกมขึ้นพอร์ทัล
        </Link>
      </section>
    </div>
  );
}
