import type { Metadata } from "next";
import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Clock,
  ExternalLink,
  Flame,
  Newspaper,
  Sparkles,
} from "lucide-react";
import {
  fetchNewsArticleBySlug,
  fetchNewsArticles,
  formatNewsDateThai,
  formatNewsFullDateThai,
  getNewsCategoryLabel,
} from "@/lib/news";
import { NewsImage } from "@/components/NewsImage";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = await fetchNewsArticleBySlug(slug);
  if (!article) {
    return { title: "ไม่พบข่าว — SIAM News" };
  }

  const desc =
    article.summary.replace(/\s+/g, " ").slice(0, 155) +
    (article.summary.length > 155 ? "..." : "");
  const ogImage = article.image_url || "/images/og-siam.png";

  return {
    title: `${article.title} — SIAM News`,
    description: desc,
    alternates: {
      canonical: `/news/${article.slug}`,
    },
    openGraph: {
      title: article.title,
      description: desc,
      url: `https://www.siamgamehub.com/news/${article.slug}`,
      type: "article",
      siteName: "SIAM (สยาม)",
      locale: "th_TH",
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: article.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: article.title,
      description: desc,
      images: [ogImage],
    },
  };
}

export default async function NewsArticlePage({ params }: PageProps) {
  const { slug } = await params;
  const [article, recentArticles] = await Promise.all([
    fetchNewsArticleBySlug(slug),
    fetchNewsArticles(8),
  ]);

  if (!article) {
    notFound();
  }

  const related = recentArticles
    .filter((a) => a.id !== article.id)
    .slice(0, 3);

  // Split summary into intro paragraphs and bullet highlights cleanly
  const lines = article.summary
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const paragraphs = lines.filter((l) => !/^[-•*]/.test(l));
  const bullets = lines
    .filter((l) => /^[-•*]/.test(l))
    .map((l) => l.replace(/^[-•*]\s*/, ""));

  return (
    <div className="mx-auto max-w-4xl px-4 pb-14 pt-6 sm:px-6 lg:px-8">
      <Link
        href="/news"
        className="inline-flex items-center gap-1.5 text-xs text-[#A1A1AA] transition-colors hover:text-[#FAFAFA]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>กลับไปหน้าข่าวสาร</span>
      </Link>

      <article className="mt-4 overflow-hidden rounded-[2px] border border-[#27272A] border-t-2 border-t-[#F97316] bg-[#121215]">
        {/* Header Metadata */}
        <div className="p-5 sm:p-8">
          <div className="flex flex-wrap items-center gap-2">
            {article.is_breaking && (
              <span className="inline-flex items-center gap-1 rounded-[2px] bg-rose-600 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white">
                <Flame className="h-3 w-3" />
                <span>BREAKING</span>
              </span>
            )}
            {article.is_featured && (
              <span className="rounded-[2px] bg-[#F97316] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#09090B]">
                FEATURED
              </span>
            )}
            <span className="rounded-[2px] border border-[#27272A] bg-[#09090B] px-2 py-0.5 text-[10px] font-bold text-[#FAFAFA]">
              {getNewsCategoryLabel(article.category)}
            </span>
          </div>

          <h1 className="mt-3 text-2xl font-bold leading-snug tracking-tight text-[#FAFAFA] sm:text-3xl">
            {article.title}
          </h1>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#A1A1AA]">
            <span className="inline-flex items-center gap-1.5">
              <Newspaper className="h-3.5 w-3.5 text-[#F97316]" />
              <span>
                แหล่งข่าว:{" "}
                <strong className="text-[#FAFAFA]">{article.source_name}</strong>
              </span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-[#71717A]" />
              <span>{formatNewsFullDateThai(article.published_at)}</span>
            </span>
          </div>
        </div>

        {/* Cover Image (with no-referrer + SIAM fallback) */}
        <div className="aspect-video w-full overflow-hidden border-y border-[#27272A] bg-[#09090B]">
          <NewsImage
            src={article.image_url}
            alt={article.title}
            sourceName={article.source_name}
            size="hero"
            loading="eager"
            className="h-full w-full object-cover"
          />
        </div>

        {/* Thai Scoop Content */}
        <div className="p-5 sm:p-8">
          <div className="space-y-4 text-sm leading-relaxed text-[#E4E4E7] sm:text-[15px]">
            {paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>

          {bullets.length > 0 && (
            <div className="mt-6 rounded-[2px] border border-[#27272A] border-l-2 border-l-[#F97316] bg-[#09090B] p-4 sm:p-5">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#F97316]">
                จุดเด่นและประเด็นสำคัญ
              </h2>
              <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[#D4D4D8] sm:text-sm">
                {bullets.map((b, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 bg-[#F97316]" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Original Source CTA */}
          <div className="mt-7 flex flex-col items-start justify-between gap-4 rounded-[2px] border border-[#27272A] bg-[#09090B] p-4 sm:flex-row sm:items-center sm:p-5">
            <div>
              <p className="text-xs font-bold text-[#FAFAFA]">
                อ่านรายละเอียดฉบับเต็มจากต้นฉบับ
              </p>
              <p className="mt-0.5 text-[11px] text-[#A1A1AA]">
                เผยแพร่โดย {article.source_name} · เปิดหน้าต่างใหม่ไปยังเว็บไซต์ต้นทาง
              </p>
            </div>

            <a
              href={article.source_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-2 rounded-[2px] bg-[#F97316] px-5 py-2.5 text-xs font-bold text-[#09090B] transition-colors hover:bg-[#EA580C] sm:text-sm"
            >
              <span>อ่านแหล่งข่าวต้นฉบับ</span>
              <ExternalLink className="h-4 w-4" />
            </a>
          </div>

          <p className="mt-4 flex items-center gap-1.5 text-[11px] text-[#71717A]">
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#F97316]" />
            <span>
              สกู๊ปนี้เรียบเรียงสรุปประเด็นสำคัญเป็นภาษาไทยสำหรับผู้เล่น SIAM โดยอ้างอิงแหล่งข่าวต้นฉบับอย่างโปร่งใส
            </span>
          </p>
        </div>
      </article>

      {/* Related News */}
      {related.length > 0 && (
        <section className="mt-10" aria-label="ข่าวสารอื่นที่น่าสนใจ">
          <div className="mb-3 flex items-center gap-2">
            <span className="h-4 w-1 bg-[#F97316]" />
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#FAFAFA]">
              ข่าวสารอื่นที่น่าสนใจ
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {related.map((rel) => (
              <Link
                key={rel.id}
                href={`/news/${rel.slug}`}
                className="group rounded-[2px] border border-[#27272A] bg-[#121215] p-3.5 transition-colors hover:border-[#F97316]/50"
              >
                <p className="text-[10px] font-semibold text-[#F97316]">
                  {rel.source_name} · {formatNewsDateThai(rel.published_at)}
                </p>
                <h3 className="mt-1.5 line-clamp-2 text-xs font-bold leading-snug text-[#FAFAFA] group-hover:text-[#F97316] sm:text-sm">
                  {rel.title}
                </h3>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
