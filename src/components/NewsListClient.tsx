"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Newspaper,
  Flame,
  ArrowRight,
  Clock,
  ExternalLink,
  Search,
  X,
  Sparkles,
} from "lucide-react";
import {
  NEWS_FILTERS,
  formatNewsDateThai,
  getNewsCategoryLabel,
  type NewsArticle,
  type NewsFilter,
} from "@/lib/news";

interface NewsListClientProps {
  initialArticles: NewsArticle[];
}

function getCategoryStyle(category: string): string {
  switch (category) {
    case "breaking":
      return "bg-rose-600 text-white";
    case "featured":
      return "bg-[#F97316] text-[#09090B]";
    case "thai":
      return "border border-[#F97316]/50 bg-[#F97316]/15 text-[#F97316]";
    case "indie":
      return "border border-emerald-500/40 bg-emerald-500/10 text-emerald-300";
    default:
      return "border border-[#27272A] bg-[#09090B] text-[#D4D4D8]";
  }
}

export function NewsListClient({ initialArticles }: NewsListClientProps) {
  const [selectedFilter, setSelectedFilter] = useState<NewsFilter>("all");
  const [query, setQuery] = useState("");

  const breakingArticles = useMemo(
    () =>
      initialArticles.filter(
        (a) => a.is_breaking || a.category === "breaking"
      ),
    [initialArticles]
  );

  const featuredArticle = useMemo(() => {
    const explicitlyFeatured = initialArticles.find((a) => a.is_featured);
    return explicitlyFeatured ?? initialArticles[0] ?? null;
  }, [initialArticles]);

  const filteredArticles = useMemo(() => {
    const q = query.trim().toLowerCase();
    return initialArticles.filter((article) => {
      let matchesFilter = true;
      if (selectedFilter === "featured") {
        matchesFilter =
          article.is_featured || article.category === "featured";
      } else if (selectedFilter === "breaking") {
        matchesFilter =
          article.is_breaking || article.category === "breaking";
      } else if (selectedFilter === "indie") {
        matchesFilter = article.category === "indie";
      } else if (selectedFilter === "thai") {
        matchesFilter = article.category === "thai";
      }

      const matchesSearch =
        !q ||
        article.title.toLowerCase().includes(q) ||
        article.summary.toLowerCase().includes(q) ||
        article.source_name.toLowerCase().includes(q);

      return matchesFilter && matchesSearch;
    });
  }, [initialArticles, selectedFilter, query]);

  const showHeroSections =
    selectedFilter === "all" && query.trim().length === 0;

  // Avoid duplicating the featured banner card at the very top of the default grid if there are multiple articles
  const gridArticles = useMemo(() => {
    if (showHeroSections && featuredArticle && filteredArticles.length > 1) {
      return filteredArticles.filter((a) => a.id !== featuredArticle.id);
    }
    return filteredArticles;
  }, [showHeroSections, featuredArticle, filteredArticles]);

  return (
    <div className="mx-auto max-w-7xl px-4 pb-14 pt-6 sm:px-6 lg:px-8">
      {/* 1. BREAKING NEWS BAR (ข่าวด่วน) */}
      {breakingArticles.length > 0 && (
        <section
          aria-label="ข่าวด่วน"
          className="mb-5 overflow-hidden rounded-[2px] border border-rose-500/40 bg-gradient-to-r from-rose-950/50 via-[#121215] to-[#121215]"
        >
          <div className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="inline-flex shrink-0 items-center gap-1 rounded-[2px] bg-rose-600 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-widest text-white">
                <Flame className="h-3 w-3" />
                <span>BREAKING</span>
              </span>
              <Link
                href={`/news/${breakingArticles[0].slug}`}
                className="truncate text-xs font-bold text-[#FAFAFA] transition-colors hover:text-[#F97316] sm:text-sm"
              >
                {breakingArticles[0].title}
              </Link>
            </div>
            <div className="flex shrink-0 items-center gap-3 text-[11px] text-[#A1A1AA]">
              <span>{breakingArticles[0].source_name}</span>
              <Link
                href={`/news/${breakingArticles[0].slug}`}
                className="inline-flex items-center gap-1 font-semibold text-[#F97316] hover:underline"
              >
                <span>อ่านด่วน</span>
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </div>

          {breakingArticles.length > 1 && (
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1 border-t border-rose-500/20 bg-[#09090B]/60 px-4 py-2 text-[11px]">
              <span className="font-semibold text-[#F97316]">ข่าวด่วนอื่น:</span>
              {breakingArticles.slice(1, 3).map((b) => (
                <Link
                  key={b.id}
                  href={`/news/${b.slug}`}
                  className="line-clamp-1 max-w-md text-[#D4D4D8] transition-colors hover:text-[#F97316]"
                >
                  • {b.title}
                </Link>
              ))}
            </div>
          )}
        </section>
      )}

      {/* PAGE HEADER */}
      <div className="flex flex-col justify-between gap-3 border-b border-[#27272A] pb-4 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-[#F97316]">
            <Newspaper className="h-3.5 w-3.5" />
            <span>SIAM GAMING NEWSROOM</span>
          </div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#FAFAFA] sm:text-3xl">
            ข่าวสารและอัปเดตวงการเกม
          </h1>
          <p className="mt-1 text-xs text-[#A1A1AA] sm:text-sm">
            สรุปสกู๊ปข่าวเกมประจำวัน เกมอินดี้ และข่าวเกมไทย อัปเดตอัตโนมัติพร้อมลิงก์แหล่งข่าวต้นฉบับ
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 self-start rounded-[2px] border border-[#27272A] bg-[#121215] px-2.5 py-1 text-[11px] text-[#A1A1AA] sm:self-auto">
          <Sparkles className="h-3 w-3 text-[#F97316]" />
          <span>ทั้งหมด {initialArticles.length} สกู๊ป</span>
        </span>
      </div>

      {/* 2. FEATURED STORY HERO BANNER (ข่าวเด่น) */}
      {showHeroSections && featuredArticle && (
        <section className="mt-6" aria-label="ข่าวเด่นประจำวัน">
          <div className="mb-2.5 flex items-center gap-2">
            <span className="h-4 w-1 bg-[#F97316]" />
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#FAFAFA] sm:text-sm">
              ข่าวเด่น (Featured Story)
            </h2>
          </div>

          <article className="group grid grid-cols-1 overflow-hidden rounded-[2px] border border-[#27272A] bg-[#121215] transition-colors hover:border-[#F97316]/60 lg:grid-cols-12">
            {/* Left 16:9 Media */}
            <Link
              href={`/news/${featuredArticle.slug}`}
              className="relative block aspect-video overflow-hidden bg-[#09090B] lg:col-span-7"
            >
              {featuredArticle.image_url ? (
                <img
                  src={featuredArticle.image_url}
                  alt={featuredArticle.title}
                  className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02]"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#18181C] via-[#121215] to-[#09090B] p-6 text-center">
                  <Newspaper className="h-10 w-10 text-[#F97316]" />
                  <p className="mt-2 text-xs font-bold uppercase tracking-[0.25em] text-[#F97316]">
                    SIAM NEWS
                  </p>
                </div>
              )}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09090B]/70 via-transparent to-transparent" />
              <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                <span className="rounded-[2px] bg-[#F97316] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#09090B]">
                  FEATURED
                </span>
                {featuredArticle.is_breaking && (
                  <span className="rounded-[2px] bg-rose-600 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white">
                    BREAKING
                  </span>
                )}
              </div>
            </Link>

            {/* Right Story Panel */}
            <div className="flex flex-col justify-between p-5 sm:p-6 lg:col-span-5">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#A1A1AA]">
                  <span
                    className={`rounded-[2px] px-2 py-0.5 text-[10px] font-bold ${getCategoryStyle(featuredArticle.category)}`}
                  >
                    {getNewsCategoryLabel(featuredArticle.category)}
                  </span>
                  <span>•</span>
                  <span className="font-medium text-[#D4D4D8]">
                    {featuredArticle.source_name}
                  </span>
                  <span>•</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {formatNewsDateThai(featuredArticle.published_at)}
                  </span>
                </div>

                <Link href={`/news/${featuredArticle.slug}`}>
                  <h3 className="mt-3 text-xl font-bold leading-snug tracking-tight text-[#FAFAFA] transition-colors group-hover:text-[#F97316] sm:text-2xl">
                    {featuredArticle.title}
                  </h3>
                </Link>

                <p className="mt-3 line-clamp-4 whitespace-pre-line text-xs leading-relaxed text-[#D4D4D8] sm:text-sm">
                  {featuredArticle.summary}
                </p>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#27272A] pt-4">
                <Link
                  href={`/news/${featuredArticle.slug}`}
                  className="inline-flex items-center gap-1.5 rounded-[2px] bg-[#F97316] px-4 py-2 text-xs font-bold text-[#09090B] transition-colors hover:bg-[#EA580C]"
                >
                  <span>อ่านสกู๊ปเต็ม</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>

                <a
                  href={featuredArticle.source_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#A1A1AA] transition-colors hover:text-[#FAFAFA]"
                >
                  <span>แหล่งข่าวต้นฉบับ</span>
                  <ExternalLink className="h-3 w-3 text-[#F97316]" />
                </a>
              </div>
            </div>
          </article>
        </section>
      )}

      {/* 3. FILTER BAR & SEARCH */}
      <section className="mt-8 flex flex-col gap-3 border-b border-[#27272A] pb-3.5 lg:flex-row lg:items-center lg:justify-between">
        <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto">
          {NEWS_FILTERS.map((f) => {
            const active = selectedFilter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setSelectedFilter(f.id)}
                className={`shrink-0 rounded-[2px] px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? "bg-[#F97316] text-[#09090B]"
                    : "bg-[#121215] text-[#A1A1AA] hover:bg-[#1F1F23] hover:text-[#FAFAFA]"
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#A1A1AA]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ค้นหาหัวข้อข่าว, แหล่งข่าว..."
            aria-label="ค้นหาข่าวสาร"
            className="h-9 w-full rounded-[2px] border border-[#27272A] bg-[#121215] pl-8 pr-7 text-xs text-[#FAFAFA] placeholder-[#71717A] focus:border-[#F97316] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="ล้างคำค้นหา"
              className="absolute right-2 top-1/2 -translate-y-1/2 text-[#A1A1AA] hover:text-[#FAFAFA]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </section>

      {/* 4. DAILY SCOOPS GRID */}
      <section className="mt-5" aria-label="สกู๊ปข่าวประจำวัน">
        {gridArticles.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {gridArticles.map((article) => (
              <article
                key={article.id}
                className="store-card group flex flex-col overflow-hidden rounded-[2px] border border-[#27272A]/80 bg-[#121215] transition-colors hover:border-[#F97316]/50"
              >
                <Link
                  href={`/news/${article.slug}`}
                  className="relative block aspect-video overflow-hidden bg-[#09090B]"
                >
                  {article.image_url ? (
                    <img
                      src={article.image_url}
                      alt={article.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#18181C] to-[#09090B] p-4">
                      <Newspaper className="h-7 w-7 text-[#F97316]/80" />
                      <span className="mt-1.5 text-[10px] font-bold uppercase tracking-[0.22em] text-[#71717A]">
                        {article.source_name}
                      </span>
                    </div>
                  )}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#121215]/80 via-transparent to-transparent" />
                  <div className="absolute left-2 top-2 flex flex-wrap gap-1">
                    {article.is_breaking && (
                      <span className="rounded-[2px] bg-rose-600 px-1.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white">
                        BREAKING
                      </span>
                    )}
                    <span
                      className={`rounded-[2px] px-1.5 py-0.5 text-[10px] font-bold ${getCategoryStyle(article.category)}`}
                    >
                      {getNewsCategoryLabel(article.category)}
                    </span>
                  </div>
                </Link>

                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <div className="flex items-center gap-2 text-[11px] text-[#71717A]">
                      <span className="font-semibold text-[#A1A1AA]">
                        {article.source_name}
                      </span>
                      <span>•</span>
                      <span>{formatNewsDateThai(article.published_at)}</span>
                    </div>

                    <Link href={`/news/${article.slug}`}>
                      <h3 className="mt-1.5 line-clamp-2 text-[15px] font-bold leading-snug text-[#FAFAFA] transition-colors group-hover:text-[#F97316]">
                        {article.title}
                      </h3>
                    </Link>

                    <p className="mt-2 line-clamp-3 whitespace-pre-line text-xs leading-relaxed text-[#A1A1AA]">
                      {article.summary}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-[#27272A]/70 pt-3 text-xs">
                    <Link
                      href={`/news/${article.slug}`}
                      className="inline-flex items-center gap-1 font-semibold text-[#F97316] hover:underline"
                    >
                      <span>อ่านสกู๊ปเต็ม</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>

                    <a
                      href={article.source_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={`เปิดต้นฉบับที่ ${article.source_name}`}
                      className="inline-flex items-center gap-1 text-[11px] text-[#71717A] transition-colors hover:text-[#FAFAFA]"
                    >
                      <span>ต้นฉบับ</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-[2px] border border-[#27272A] bg-[#121215] px-6 py-14 text-center">
            <Newspaper className="mx-auto h-8 w-8 text-[#F97316]" />
            <h3 className="mt-3 text-base font-bold text-[#FAFAFA]">
              {initialArticles.length === 0
                ? "กำลังเตรียมสกู๊ปข่าวเกมรอบแรก"
                : "ไม่พบข่าวที่ตรงกับหมวดหมู่หรือคำค้นหา"}
            </h3>
            <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-[#A1A1AA]">
              {initialArticles.length === 0
                ? "ระบบสรุปข่าวเกมรายวันอัตโนมัติ (PC Gamer, Gematsu, Steam News) พร้อมทำงานแล้ว เมื่อระบบ Cron รันรอบแรก สกู๊ปข่าวภาษาไทยจะปรากฏที่นี่ทันที"
                : "ลองเลือกหมวดหมู่อื่นหรือล้างคำค้นหาเพื่อดูข่าวทั้งหมด"}
            </p>
            {initialArticles.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setSelectedFilter("all");
                  setQuery("");
                }}
                className="mt-4 rounded-[2px] bg-[#F97316] px-4 py-2 text-xs font-bold text-[#09090B] hover:bg-[#EA580C]"
              >
                แสดงข่าวทั้งหมด
              </button>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
