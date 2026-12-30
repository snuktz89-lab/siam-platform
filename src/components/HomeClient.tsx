"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Play,
  ShoppingBag,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  SearchX,
  Upload,
} from "lucide-react";
import {
  CATEGORY_FILTERS,
  MOCK_GAMES,
  formatPriceTHB,
} from "@/data/mockGames";
import { GameCard } from "@/components/GameCard";
import { GameBadgePill } from "@/components/GameBadgePill";
import { useStore } from "@/components/StoreProvider";
import type { GameCategory } from "@/types/game";

const VALID_CATEGORIES = new Set<string>(CATEGORY_FILTERS.map((c) => c.id));

export function HomeClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    searchQuery,
    setSearchQuery,
    openWebGLDemo,
    openCheckout,
    isOwned,
    addGameToLibrary,
    showToast,
  } = useStore();

  const urlCategory = searchParams.get("category");
  const urlQuery = searchParams.get("q");

  const [selectedCategory, setSelectedCategory] = useState<GameCategory>("All");
  const [heroIndex, setHeroIndex] = useState(0);

  const featuredGames = useMemo(
    () => MOCK_GAMES.filter((g) => g.isFeatured),
    []
  );
  const currentHero = featuredGames[heroIndex] ?? MOCK_GAMES[0];

  // Sync URL query params into local filter state
  useEffect(() => {
    if (urlCategory && VALID_CATEGORIES.has(urlCategory)) {
      setSelectedCategory(urlCategory as GameCategory);
    } else if (!urlCategory) {
      setSelectedCategory("All");
    }
  }, [urlCategory]);

  useEffect(() => {
    if (urlQuery !== null) {
      setSearchQuery(urlQuery);
    }
  }, [urlQuery, setSearchQuery]);

  // Subtle auto-rotate hero carousel every 9 seconds
  useEffect(() => {
    if (featuredGames.length <= 1) return;
    const timer = window.setInterval(() => {
      setHeroIndex((idx) => (idx + 1) % featuredGames.length);
    }, 9000);
    return () => window.clearInterval(timer);
  }, [featuredGames.length]);

  const handleCategoryClick = (category: GameCategory) => {
    setSelectedCategory(category);
    if (category === "All") {
      router.replace("/", { scroll: false });
    } else {
      router.replace(`/?category=${encodeURIComponent(category)}`, {
        scroll: false,
      });
    }
  };

  const filteredGames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return MOCK_GAMES.filter((game) => {
      const matchesCategory =
        selectedCategory === "All" ||
        game.categories.includes(selectedCategory);

      const matchesSearch =
        !q ||
        game.title.toLowerCase().includes(q) ||
        game.thaiTitle.toLowerCase().includes(q) ||
        game.developer.toLowerCase().includes(q) ||
        game.tagline.toLowerCase().includes(q) ||
        game.badges.some((b) => b.toLowerCase().includes(q));

      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  const heroOwned = isOwned(currentHero.id);

  const handleHeroBuy = () => {
    if (currentHero.priceTHB === 0) {
      addGameToLibrary(
        currentHero,
        "Free Claim",
        `SI-FREE-${Math.floor(1000 + Math.random() * 9000)}`
      );
      showToast(`รับเกมฟรี "${currentHero.title}" เข้าคลังเรียบร้อยแล้ว!`);
    } else {
      openCheckout(currentHero);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pb-12 pt-6 sm:px-6 lg:px-8">
      {/* HERO CAROUSEL / FEATURED BANNER */}
      <section aria-label="เกมแนะนำประจำสัปดาห์" className="relative">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Main 16:9 Featured Stage */}
          <div className="group relative overflow-hidden rounded-2xl border border-[#232A38] bg-[#141821] lg:col-span-9">
            <div className="relative aspect-[16/10] w-full sm:aspect-video">
              <img
                key={currentHero.id}
                src={currentHero.bannerImage}
                alt={`${currentHero.title} — ${currentHero.thaiTitle}`}
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02]"
              />
              {/* Multi-stop cinematic readability gradient */}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0D12] via-[#0B0D12]/55 to-black/15" />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0B0D12]/90 via-[#0B0D12]/35 to-transparent" />

              {/* Top Row: Spotlight Label & Mobile Carousel Arrows */}
              <div className="absolute inset-x-4 top-4 flex items-center justify-between sm:inset-x-6 sm:top-5">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/45 bg-[#0B0D12]/80 px-3 py-1 text-[11px] font-semibold tracking-wider text-[#D4AF37] backdrop-blur-md">
                  <Sparkles className="h-3.5 w-3.5" />
                  FEATURED THAI INDIE
                </span>

                <div className="flex items-center gap-1.5 lg:hidden">
                  <button
                    type="button"
                    aria-label="เกมแนะนำก่อนหน้า"
                    onClick={() =>
                      setHeroIndex(
                        (i) => (i - 1 + featuredGames.length) % featuredGames.length
                      )
                    }
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-[#232A38] bg-[#0B0D12]/80 text-[#F8FAFC] backdrop-blur-md hover:border-[#D4AF37]"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="เกมแนะนำถัดไป"
                    onClick={() =>
                      setHeroIndex((i) => (i + 1) % featuredGames.length)
                    }
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-[#232A38] bg-[#0B0D12]/80 text-[#F8FAFC] backdrop-blur-md hover:border-[#D4AF37]"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Bottom Hero Content */}
              <div className="absolute inset-x-4 bottom-4 sm:inset-x-7 sm:bottom-7">
                <div className="mb-2.5 flex flex-wrap gap-1.5">
                  {currentHero.badges.map((badge) => (
                    <GameBadgePill key={badge} badge={badge} size="sm" />
                  ))}
                </div>

                <Link href={`/games/${currentHero.slug}`} className="group/title block">
                  <h1 className="text-2xl font-bold tracking-tight text-[#F8FAFC] transition-colors group-hover/title:text-[#D4AF37] sm:text-4xl">
                    {currentHero.title}
                  </h1>
                  <p className="mt-0.5 text-sm font-medium text-[#D4AF37]/90 sm:text-base">
                    {currentHero.thaiTitle} • โดย {currentHero.developer}
                  </p>
                </Link>

                <p className="mt-2 hidden max-w-xl text-sm leading-relaxed text-[#CBD5E1] sm:line-clamp-2 sm:block">
                  {currentHero.tagline}
                </p>

                {/* Hero CTAs */}
                <div className="mt-4 flex flex-wrap items-center gap-2.5 sm:mt-5 sm:gap-3">
                  {currentHero.hasWebGLDemo && (
                    <button
                      type="button"
                      onClick={() => openWebGLDemo(currentHero)}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#D4AF37] px-4 py-2.5 text-xs font-bold text-[#0B0D12] shadow-lg shadow-[#D4AF37]/20 transition-all hover:bg-[#E5C158] sm:px-5 sm:py-3 sm:text-sm"
                    >
                      <Play className="h-4 w-4 fill-current" />
                      <span>เล่น Demo (WebGL)</span>
                    </button>
                  )}

                  {heroOwned ? (
                    <Link
                      href="/library"
                      className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/45 bg-emerald-500/15 px-4 py-2.5 text-xs font-semibold text-emerald-300 backdrop-blur-md transition-colors hover:bg-emerald-500/25 sm:px-5 sm:py-3 sm:text-sm"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      <span>เปิดในคลังเกม</span>
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={handleHeroBuy}
                      className="inline-flex items-center gap-2 rounded-xl border border-[#F8FAFC]/25 bg-[#141821]/85 px-4 py-2.5 text-xs font-semibold text-[#F8FAFC] backdrop-blur-md transition-all hover:border-[#D4AF37] hover:text-[#D4AF37] sm:px-5 sm:py-3 sm:text-sm"
                    >
                      <ShoppingBag className="h-4 w-4" />
                      <span>
                        {currentHero.priceTHB === 0
                          ? "รับเกมฟรี (Free)"
                          : `ซื้อเลย ${formatPriceTHB(currentHero.priceTHB)}`}
                      </span>
                    </button>
                  )}

                  <Link
                    href={`/games/${currentHero.slug}`}
                    className="inline-flex items-center gap-1 px-2 py-2 text-xs font-medium text-[#94A3B8] transition-colors hover:text-[#F8FAFC] sm:text-sm"
                  >
                    <span>รายละเอียด</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Right Rail: Epic/Steam-style Featured Switcher (Desktop) */}
          <div className="hidden flex-col justify-between gap-2.5 lg:col-span-3 lg:flex">
            {featuredGames.map((game, idx) => {
              const active = idx === heroIndex;
              return (
                <button
                  key={game.id}
                  type="button"
                  onClick={() => setHeroIndex(idx)}
                  className={`group flex flex-1 items-center gap-3 rounded-xl border p-2.5 text-left transition-all ${
                    active
                      ? "border-[#D4AF37]/70 bg-[#1A202D] shadow-lg shadow-[#D4AF37]/10"
                      : "border-[#232A38] bg-[#141821]/70 hover:border-[#343E52] hover:bg-[#141821]"
                  }`}
                >
                  <div className="relative aspect-video w-24 shrink-0 overflow-hidden rounded-lg bg-[#0B0D12]">
                    <img
                      src={game.coverImage}
                      alt={game.title}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p
                      className={`truncate text-sm font-semibold ${
                        active ? "text-[#D4AF37]" : "text-[#F8FAFC]"
                      }`}
                    >
                      {game.title}
                    </p>
                    <p className="mt-0.5 truncate text-[11px] text-[#94A3B8]">
                      {game.thaiTitle}
                    </p>
                    <div className="mt-1.5 flex items-center justify-between">
                      <span
                        className={`text-xs font-bold ${
                          game.priceTHB === 0 ? "text-emerald-400" : "text-[#F8FAFC]"
                        }`}
                      >
                        {formatPriceTHB(game.priceTHB)}
                      </span>
                      {game.hasWebGLDemo && (
                        <span className="rounded bg-emerald-400/10 px-1.5 py-0.5 text-[10px] font-medium text-emerald-300">
                          WebGL
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* CATEGORY FILTER PILLS + CATALOG HEADER */}
      <section className="mt-10" aria-label="คลังเกมทั้งหมดในสโตร์">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-[#F8FAFC] sm:text-2xl">
              สำรวจเกมอินดี้ไทย
            </h2>
            <p className="mt-1 text-sm text-[#94A3B8]">
              คัดสรรเกมคุณภาพจากนักพัฒนาไทยและสตูดิโออิสระ พร้อมทดลองเล่นบนเว็บได้ทันที
            </p>
          </div>
          <p className="text-xs font-medium text-[#94A3B8]">
            แสดง{" "}
            <span className="font-semibold text-[#D4AF37]">
              {filteredGames.length}
            </span>{" "}
            จาก {MOCK_GAMES.length} เกม
          </p>
        </div>

        {/* Filter Pills */}
        <div className="no-scrollbar mt-5 flex items-center gap-2 overflow-x-auto pb-2">
          {CATEGORY_FILTERS.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategoryClick(cat.id)}
                className={`shrink-0 rounded-full border px-4 py-2 text-xs font-semibold transition-all sm:text-sm ${
                  active
                    ? "border-[#D4AF37] bg-[#D4AF37] text-[#0B0D12] shadow-md shadow-[#D4AF37]/20"
                    : "border-[#232A38] bg-[#141821] text-[#94A3B8] hover:border-[#D4AF37]/50 hover:text-[#F8FAFC]"
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Active Search Indicator */}
        {searchQuery.trim() && (
          <div className="mt-3 flex items-center justify-between rounded-xl border border-[#232A38] bg-[#141821]/70 px-4 py-2.5 text-sm">
            <span className="text-[#94A3B8]">
              ผลการค้นหาสำหรับ:{" "}
              <strong className="text-[#D4AF37]">&ldquo;{searchQuery}&rdquo;</strong>
            </span>
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="text-xs font-medium text-[#94A3B8] underline hover:text-[#F8FAFC]"
            >
              ล้างคำค้นหา
            </button>
          </div>
        )}

        {/* GAME GRID */}
        {filteredGames.length > 0 ? (
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredGames.map((game) => (
              <GameCard key={game.id} game={game} />
            ))}
          </div>
        ) : (
          <div className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-[#232A38] bg-[#141821]/60 px-6 py-16 text-center">
            <SearchX className="h-10 w-10 text-[#94A3B8]" />
            <h3 className="mt-3 text-base font-semibold text-[#F8FAFC]">
              ไม่พบเกมที่ตรงกับเงื่อนไข
            </h3>
            <p className="mt-1 max-w-md text-sm text-[#94A3B8]">
              ลองเปลี่ยนหมวดหมู่หรือค้นหาด้วยคำอื่น เช่น ชื่อแนวเกมหรือชื่อสตูดิโอ
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                handleCategoryClick("All");
              }}
              className="mt-5 rounded-xl bg-[#D4AF37] px-5 py-2.5 text-sm font-bold text-[#0B0D12] hover:bg-[#E5C158]"
            >
              แสดงเกมทั้งหมด
            </button>
          </div>
        )}
      </section>

      {/* DEVELOPER BETA LAUNCH CALLOUT */}
      <section className="mt-16 overflow-hidden rounded-2xl border border-[#D4AF37]/30 bg-gradient-to-r from-[#141821] via-[#171C28] to-[#141821] p-6 sm:p-8">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-md border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-2.5 py-1 text-xs font-semibold text-[#D4AF37]">
              สำหรับนักพัฒนาเกมไทย (BETA LAUNCH)
            </span>
            <h2 className="mt-3 text-xl font-bold text-[#F8FAFC] sm:text-2xl">
              วางขายเกมอินดี้ของคุณบน <span className="text-[#D4AF37]">SIAM</span> ฟรีค่าแรกเข้า 0 บาท
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#94A3B8]">
              รับส่วนแบ่งรายได้สูงสุด 85–90% (ค่า GP เพียง 10–15% เทียบกับ 30%
              บนสโตร์ต่างประเทศ) พร้อมระบบรับชำระ PromptPay และพื้นที่ฝัง WebGL Demo
              ให้ผู้เล่นไทยลองเล่นก่อนซื้อได้ทันที
            </p>
          </div>
          <Link
            href="/submit"
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#D4AF37] px-6 py-3.5 text-sm font-bold text-[#0B0D12] shadow-lg shadow-[#D4AF37]/15 transition-colors hover:bg-[#E5C158]"
          >
            <Upload className="h-4 w-4" />
            <span>ส่งเกมเข้าร่วม Beta</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
