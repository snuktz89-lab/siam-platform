import { supabaseConfig } from "@/lib/supabase";

export type NewsCategory =
  | "featured"
  | "breaking"
  | "indie"
  | "thai"
  | "general";

export type NewsFilter = "all" | "featured" | "breaking" | "indie" | "thai";

export const NEWS_FILTERS: { id: NewsFilter; label: string }[] = [
  { id: "all", label: "ทั้งหมด" },
  { id: "featured", label: "ข่าวเด่น" },
  { id: "breaking", label: "ข่าวด่วน" },
  { id: "indie", label: "เกมอินดี้" },
  { id: "thai", label: "เกมไทย" },
];

export function getNewsCategoryLabel(category: string): string {
  switch (category) {
    case "featured":
      return "ข่าวเด่น";
    case "breaking":
      return "ข่าวด่วน";
    case "indie":
      return "เกมอินดี้";
    case "thai":
      return "เกมไทย";
    default:
      return "ข่าวเกมทั่วไป";
  }
}

export interface NewsArticle {
  id: string;
  title: string;
  slug: string;
  summary: string;
  category: NewsCategory;
  source_name: string;
  source_url: string;
  image_url: string | null;
  is_featured: boolean;
  is_breaking: boolean;
  published_at: string;
  created_at: string;
}

export function formatNewsDateThai(iso: string): string {
  try {
    const date = new Date(iso);
    const diffSec = Math.floor((Date.now() - date.getTime()) / 1000);
    if (diffSec >= 0 && diffSec < 60) return "เมื่อสักครู่";
    if (diffSec >= 60 && diffSec < 3600) {
      return `${Math.floor(diffSec / 60)} นาทีที่แล้ว`;
    }
    if (diffSec >= 3600 && diffSec < 86400) {
      return `${Math.floor(diffSec / 3600)} ชม. ที่แล้ว`;
    }
    return date.toLocaleDateString("th-TH", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return iso;
  }
}

export function formatNewsFullDateThai(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString("th-TH", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

export async function fetchNewsArticles(limit = 60): Promise<NewsArticle[]> {
  if (!supabaseConfig.isConfigured) return [];

  const select =
    "id,title,slug,summary,category,source_name,source_url,image_url,is_featured,is_breaking,published_at,created_at";
  const endpoint = `${supabaseConfig.url}/rest/v1/news_articles?select=${encodeURIComponent(select)}&order=published_at.desc&limit=${limit}`;

  try {
    const res = await fetch(endpoint, {
      method: "GET",
      headers: {
        apikey: supabaseConfig.anonKey,
        Accept: "application/json",
      },
      cache: "no-store",
    });
    if (!res.ok) return [];
    return (await res.json()) as NewsArticle[];
  } catch {
    return [];
  }
}

export async function fetchNewsArticleBySlug(
  slug: string
): Promise<NewsArticle | null> {
  if (!supabaseConfig.isConfigured || !slug) return null;

  const select =
    "id,title,slug,summary,category,source_name,source_url,image_url,is_featured,is_breaking,published_at,created_at";
  const endpoint = `${supabaseConfig.url}/rest/v1/news_articles?slug=eq.${encodeURIComponent(slug)}&select=${encodeURIComponent(select)}&limit=1`;

  try {
    const res = await fetch(endpoint, {
      method: "GET",
      headers: {
        apikey: supabaseConfig.anonKey,
        Accept: "application/json",
      },
      cache: "no-store",
    });
    if (!res.ok) return null;
    const rows = (await res.json()) as NewsArticle[];
    return rows[0] ?? null;
  } catch {
    return null;
  }
}
