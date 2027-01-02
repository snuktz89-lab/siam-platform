import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { GoogleGenAI } from "@google/genai";

export const runtime = "nodejs";
export const maxDuration = 60;
export const preferredRegion = "sin1";

const ADMIN_UID = "68ab4b95-03d3-46f8-b40c-38c479ad5f41";
const ADMIN_EMAIL = "snuktz89@gmail.com";
const DEFAULT_LIMIT = 1;
const MAX_LIMIT = 3;
const STORAGE_BUCKET = "game-covers";
const MAX_COVER_BYTES = 4 * 1024 * 1024;

interface RssSource {
  name: string;
  url: string;
  defaultCategory: "indie" | "general";
}

interface RawFeedItem {
  sourceName: string;
  title: string;
  link: string;
  snippet: string;
  imageUrl: string | null;
  publishedAt: string;
  defaultCategory: "indie" | "general";
}

interface GeminiSingleScoop {
  title: string;
  summary: string;
  category: "featured" | "breaking" | "indie" | "thai" | "general";
  is_featured: boolean;
  is_breaking: boolean;
}

// Fast, CDN-friendly gaming RSS feeds with reliable high-res 16:9 cover images
const RSS_SOURCES: RssSource[] = [
  {
    name: "Eurogamer",
    url: "https://www.eurogamer.net/feed/news",
    defaultCategory: "general",
  },
  {
    name: "Rock Paper Shotgun",
    url: "https://www.rockpapershotgun.com/feed/news",
    defaultCategory: "indie",
  },
  {
    name: "IGN",
    url: "https://feeds.feedburner.com/ign/games-all",
    defaultCategory: "general",
  },
  {
    name: "Steam News",
    url: "https://store.steampowered.com/feeds/news.xml",
    defaultCategory: "general",
  },
];

function buildSupabaseSecretHeaders(
  secretKey: string,
  extra: Record<string, string> = {}
): Record<string, string> {
  const cleanKey = secretKey.trim();
  const headers: Record<string, string> = {
    apikey: cleanKey,
    Accept: "application/json",
    ...extra,
  };
  if (!cleanKey.startsWith("sb_")) {
    headers.Authorization = `Bearer ${cleanKey}`;
  }
  return headers;
}

function isVerifiedAdminUser(
  user: { id?: string; email?: string | null } | null | undefined
): boolean {
  if (!user?.id || !user?.email) return false;
  return (
    user.id === ADMIN_UID &&
    user.email.trim().toLowerCase() === ADMIN_EMAIL
  );
}

async function verifyAdminRequest(
  request: NextRequest,
  supabaseUrl: string,
  supabaseAnonKey: string
): Promise<boolean> {
  if (!supabaseUrl || !supabaseAnonKey) return false;

  const authHeader = request.headers.get("authorization") ?? "";
  if (authHeader.startsWith("Bearer ")) {
    const token = authHeader.slice(7).trim();
    if (token) {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 3000);
      try {
        const res = await fetch(`${supabaseUrl}/auth/v1/user`, {
          method: "GET",
          headers: {
            apikey: supabaseAnonKey,
            Authorization: `Bearer ${token}`,
          },
          signal: ctrl.signal,
          cache: "no-store",
        });
        if (res.ok) {
          const user = (await res.json()) as { id?: string; email?: string };
          if (isVerifiedAdminUser(user)) return true;
        }
      } catch {
        // Fall through to cookie check
      } finally {
        clearTimeout(timer);
      }
    }
  }

  try {
    const cookieStore = await cookies();
    const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll() {
          // Read-only verification
        },
      },
    });
    const { data } = await supabase.auth.getUser();
    if (isVerifiedAdminUser(data.user)) return true;
  } catch {
    return false;
  }

  return false;
}

function decodeXmlEntities(text: string): string {
  return text
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_m, code) => String.fromCharCode(Number(code)))
    .replace(/&nbsp;/g, " ");
}

function stripHtml(html: string): string {
  return decodeXmlEntities(html)
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function extractTag(block: string, tagName: string): string {
  const re = new RegExp(
    `<${tagName}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tagName}>`,
    "i"
  );
  const match = block.match(re);
  return match?.[1] ? match[1].trim() : "";
}

function extractImageFromItem(
  block: string,
  rawDescription: string
): string | null {
  const mediaMatch =
    block.match(/<media:(?:content|thumbnail)[^>]+url=["']([^"']+)["']/i) ??
    block.match(/<enclosure[^>]+url=["']([^"']+)["'][^>]*type=["']image\//i) ??
    block.match(
      /<enclosure[^>]+type=["']image\/[^"']*["'][^>]+url=["']([^"']+)["']/i
    ) ??
    decodeXmlEntities(rawDescription).match(
      /<img[^>]+src=["'](https?:\/\/[^"']+)["']/i
    );

  const rawUrl = mediaMatch?.[1]?.trim();
  if (!rawUrl) return null;
  const decoded = decodeXmlEntities(rawUrl).trim();
  return /^https?:\/\//i.test(decoded) ? decoded : null;
}

function parseRssXml(xml: string, source: RssSource): RawFeedItem[] {
  const items: RawFeedItem[] = [];
  const itemMatches = xml.match(/<item\b[\s\S]*?<\/item>/gi) ?? [];

  for (const block of itemMatches.slice(0, 6)) {
    const rawTitle = extractTag(block, "title");
    const rawLink = extractTag(block, "link");
    const rawDesc =
      extractTag(block, "description") || extractTag(block, "content:encoded");
    const rawDate =
      extractTag(block, "pubDate") || extractTag(block, "dc:date");

    const title = stripHtml(rawTitle);
    const link = decodeXmlEntities(rawLink).trim();
    if (!title || !/^https?:\/\//i.test(link)) continue;

    const snippet = stripHtml(rawDesc).slice(0, 320);
    const imageUrl = extractImageFromItem(block, rawDesc);

    let publishedAt = new Date().toISOString();
    if (rawDate) {
      const parsed = new Date(rawDate);
      if (!Number.isNaN(parsed.getTime())) {
        publishedAt = parsed.toISOString();
      }
    }

    items.push({
      sourceName: source.name,
      title,
      link,
      snippet,
      imageUrl,
      publishedAt,
      defaultCategory: source.defaultCategory,
    });
  }

  return items;
}

async function fetchSourceFeed(source: RssSource): Promise<RawFeedItem[]> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3000);
  try {
    const res = await fetch(source.url, {
      method: "GET",
      headers: {
        "User-Agent": "SIAM-GameHub-NewsBot/1.0 (+https://www.siamgamehub.com)",
        Accept:
          "application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.8",
      },
      signal: controller.signal,
      cache: "no-store",
    });
    if (!res.ok) return [];
    const xml = await res.text();
    return parseRssXml(xml, source);
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Fallback: fetches `<meta property="og:image">` (or `twitter:image`) from the original article HTML.
 */
async function fetchOgImageFromPage(articleUrl: string): Promise<string | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3000);
  try {
    const res = await fetch(articleUrl, {
      method: "GET",
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
        Accept: "text/html,application/xhtml+xml",
      },
      redirect: "follow",
      signal: controller.signal,
      cache: "no-store",
    });
    if (!res.ok) return null;
    const html = (await res.text()).slice(0, 60_000);
    const match =
      html.match(
        /<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i
      ) ??
      html.match(
        /<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i
      ) ??
      html.match(
        /<meta[^>]+name=["']twitter:image["'][^>]+content=["']([^"']+)["']/i
      ) ??
      html.match(
        /<meta[^>]+content=["']([^"']+)["'][^>]+name=["']twitter:image["']/i
      );

    const candidate = match?.[1] ? decodeXmlEntities(match[1]).trim() : "";
    if (!candidate) return null;
    const resolved = new URL(candidate, articleUrl).toString();
    return /^https?:\/\//i.test(resolved) ? resolved : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Downloads the cover image server-side and uploads it into Supabase Storage (`game-covers/news/...`)
 * so SIAM serves news covers from our own fast CDN without any third-party hotlink blocking.
 */
async function mirrorImageToSupabaseStorage(
  remoteImageUrl: string,
  slug: string,
  supabaseUrl: string,
  serviceRoleKey: string
): Promise<string | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3500);

  try {
    const parsed = new URL(remoteImageUrl);
    const imgRes = await fetch(remoteImageUrl, {
      method: "GET",
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
        Accept: "image/avif,image/webp,image/apng,image/*,*/*;q=0.8",
        Referer: `${parsed.origin}/`,
      },
      redirect: "follow",
      signal: controller.signal,
      cache: "no-store",
    });

    if (!imgRes.ok) return null;
    const contentType = (imgRes.headers.get("content-type") ?? "").split(";")[0].trim().toLowerCase();
    const extMap: Record<string, string> = {
      "image/jpeg": "jpg",
      "image/png": "png",
      "image/webp": "webp",
      "image/gif": "gif",
    };
    const ext = extMap[contentType];
    if (!ext) return null;

    const buffer = await imgRes.arrayBuffer();
    if (buffer.byteLength === 0 || buffer.byteLength > MAX_COVER_BYTES) {
      return null;
    }

    const objectPath = `news/${slug}.${ext}`;
    const uploadRes = await fetch(
      `${supabaseUrl}/storage/v1/object/${STORAGE_BUCKET}/${objectPath}`,
      {
        method: "POST",
        headers: buildSupabaseSecretHeaders(serviceRoleKey, {
          "Content-Type": contentType,
          "x-upsert": "true",
          "cache-control": "31536000",
        }),
        body: buffer,
      }
    );

    if (!uploadRes.ok) return null;
    return `${supabaseUrl}/storage/v1/object/public/${STORAGE_BUCKET}/${objectPath}`;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function makeNewsSlug(englishTitle: string): string {
  const ascii = englishTitle
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 56);
  const suffix = Math.random().toString(36).slice(2, 7);
  if (ascii.length >= 4) {
    return `${ascii}-${suffix}`;
  }
  return `siam-news-${Date.now().toString(36).slice(-5)}-${suffix}`;
}

function extractJsonObject(rawText: string): GeminiSingleScoop {
  const cleaned = rawText
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) {
    throw new Error(`Gemini ไม่ได้คืน JSON Object: ${cleaned.slice(0, 120)}`);
  }
  return JSON.parse(cleaned.slice(start, end + 1)) as GeminiSingleScoop;
}

async function summarizeSingleItemFast(
  item: RawFeedItem,
  apiKey: string
): Promise<{ scoop: GeminiSingleScoop; modelUsed: string }> {
  const client = new GoogleGenAI({
    apiKey: apiKey.trim(),
    httpOptions: { timeout: 12_000 },
  });

  const prompt = `สรุปข่าวเกมนี้เป็นสกู๊ปภาษาไทยสั้นๆ สำหรับเว็บ SIAM (ห้ามแปลคำต่อคำ) ตอบเป็น JSON Object เท่านั้น:
{"title":"พาดหัวไทยสั้นคมไม่เกิน 110 ตัวอักษร","summary":"สรุปสกู๊ป 2-3 ประโยคภาษาไทย\\n• จุดเด่น 1\\n• จุดเด่น 2","category":"indie|thai|featured|breaking|general","is_featured":false,"is_breaking":false}
แหล่งข่าว: ${item.sourceName}
หัวข้อ: ${item.title}
โปรย: ${item.snippet}`;

  const candidateModels = ["gemini-3.5-flash-lite", "gemini-helium"];
  const errors: string[] = [];

  for (const model of candidateModels) {
    try {
      const interaction = await client.interactions.create({
        model,
        input: prompt,
        store: false,
        generation_config: {
          max_output_tokens: 380,
          thinking_level: "minimal",
        },
      });
      const text = interaction.output_text ?? "";
      const scoop = extractJsonObject(text);
      return { scoop, modelUsed: model };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      errors.push(`${model}: ${msg}`);
    }
  }

  throw new Error(errors.join(" | "));
}

async function handleFetchNews(request: NextRequest) {
  const t0 = Date.now();
  const timingsMs: Record<string, number> = {};

  try {
    const urlObj = new URL(request.url);
    const limitParam = Number(urlObj.searchParams.get("limit") ?? DEFAULT_LIMIT);
    const limit = Number.isFinite(limitParam)
      ? Math.max(1, Math.min(MAX_LIMIT, Math.floor(limitParam)))
      : DEFAULT_LIMIT;

    const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").replace(
      /\/+$/,
      ""
    );
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
    const cronSecret = process.env.CRON_SECRET;
    const authHeader = request.headers.get("authorization");

    const tAuth = Date.now();
    const hasValidCronSecret = Boolean(
      cronSecret && authHeader === `Bearer ${cronSecret}`
    );
    const isVerifiedAdmin = hasValidCronSecret
      ? false
      : await verifyAdminRequest(request, supabaseUrl, supabaseAnonKey);
    timingsMs.auth = Date.now() - tAuth;

    if (!hasValidCronSecret && !isVerifiedAdmin) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Unauthorized (401): ต้องใช้ CRON_SECRET หรือสิทธิ์ล็อกอิน Admin เท่านั้น",
        },
        { status: 401 }
      );
    }

    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
    const geminiApiKey = process.env.GEMINI_API_KEY?.trim();

    if (!supabaseUrl || !serviceRoleKey) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "ขาด Environment Variable: SUPABASE_SERVICE_ROLE_KEY (กรุณาเพิ่มใน Vercel แล้ว Redeploy)",
        },
        { status: 500 }
      );
    }

    if (!geminiApiKey) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "ขาด Environment Variable: GEMINI_API_KEY (กรุณาเพิ่มใน Vercel แล้ว Redeploy)",
        },
        { status: 500 }
      );
    }

    // 1. Fetch RSS feeds & existing Supabase source_urls in parallel
    const tRssDb = Date.now();
    const [feedResults, existingRes] = await Promise.all([
      Promise.all(RSS_SOURCES.map(fetchSourceFeed)),
      fetch(
        `${supabaseUrl}/rest/v1/news_articles?select=source_url&order=created_at.desc&limit=200`,
        {
          method: "GET",
          headers: buildSupabaseSecretHeaders(serviceRoleKey),
          cache: "no-store",
        }
      ),
    ]);
    timingsMs.rssAndDbRead = Date.now() - tRssDb;

    if (!existingRes.ok) {
      const errBody = await existingRes.text();
      return NextResponse.json(
        {
          ok: false,
          timingsMs,
          error: `เชื่อมต่อ Supabase (อ่าน news_articles) ไม่สำเร็จ (HTTP ${existingRes.status}): ${errBody.slice(0, 240)}`,
        },
        { status: 500 }
      );
    }

    const existingUrls = new Set<string>();
    const existingRows = (await existingRes.json()) as { source_url: string }[];
    for (const r of existingRows) existingUrls.add(r.source_url);

    // Interleave feeds so Eurogamer, RPS, IGN, and Steam News rotate cleanly
    const rawCombined: RawFeedItem[] = [];
    for (let i = 0; i < 6; i++) {
      for (const list of feedResults) {
        if (list[i]) rawCombined.push(list[i]);
      }
    }

    const seenInBatch = new Set<string>();
    const candidates: RawFeedItem[] = [];
    for (const item of rawCombined) {
      if (seenInBatch.has(item.link) || existingUrls.has(item.link)) continue;
      seenInBatch.add(item.link);
      candidates.push(item);
      if (candidates.length >= limit) break;
    }

    if (candidates.length === 0) {
      timingsMs.total = Date.now() - t0;
      return NextResponse.json({
        ok: true,
        inserted: 0,
        timingsMs,
        message: "ข่าวล่าสุดทั้งหมดมีอยู่ในระบบแล้ว (ไม่มีข่าวใหม่เพิ่ม)",
      });
    }

    // 2. Summarize with Gemini AND resolve/mirror real cover image in parallel!
    const tProcess = Date.now();
    const validCategories = new Set([
      "featured",
      "breaking",
      "indie",
      "thai",
      "general",
    ]);

    const rowsToInsert = [];
    let modelUsed = "";
    const isFirstEverBatch = existingUrls.size === 0;

    for (let idx = 0; idx < candidates.length; idx++) {
      const src = candidates[idx];
      const slug = makeNewsSlug(src.title);

      // Run Gemini summarization + cover image discovery/mirroring in parallel!
      const resolveCover = async (): Promise<string | null> => {
        const candidateImageUrl =
          src.imageUrl || (await fetchOgImageFromPage(src.link));
        if (!candidateImageUrl) return null;

        const mirroredUrl = await mirrorImageToSupabaseStorage(
          candidateImageUrl,
          slug,
          supabaseUrl,
          serviceRoleKey
        );
        return mirroredUrl ?? candidateImageUrl;
      };

      let scoop: GeminiSingleScoop;
      let finalImageUrl: string | null = null;

      try {
        const [geminiRes, resolvedImg] = await Promise.all([
          summarizeSingleItemFast(src, geminiApiKey),
          resolveCover(),
        ]);
        scoop = geminiRes.scoop;
        modelUsed = geminiRes.modelUsed;
        finalImageUrl = resolvedImg;
      } catch (err) {
        timingsMs.process = Date.now() - tProcess;
        timingsMs.total = Date.now() - t0;
        const msg = err instanceof Error ? err.message : String(err);
        return NextResponse.json(
          {
            ok: false,
            timingsMs,
            error: `Gemini API สรุปข่าวไม่สำเร็จ: ${msg.slice(0, 320)}`,
          },
          { status: 502 }
        );
      }

      const title = String(scoop.title ?? "").trim();
      const summary = String(scoop.summary ?? "").trim();
      if (title.length < 2 || summary.length < 10) continue;

      const category = validCategories.has(scoop.category)
        ? scoop.category
        : src.defaultCategory;

      rowsToInsert.push({
        title: title.slice(0, 240),
        slug,
        summary,
        category,
        source_name: src.sourceName,
        source_url: src.link,
        image_url: finalImageUrl,
        is_featured:
          Boolean(scoop.is_featured) || (isFirstEverBatch && idx === 0),
        is_breaking: Boolean(scoop.is_breaking),
        published_at: src.publishedAt,
      });
    }
    timingsMs.process = Date.now() - tProcess;

    if (rowsToInsert.length === 0) {
      timingsMs.total = Date.now() - t0;
      return NextResponse.json(
        {
          ok: false,
          timingsMs,
          error: "Gemini ไม่ได้ส่งข้อมูลสกู๊ปที่ถูกต้องกลับมา กรุณาลองใหม่",
        },
        { status: 502 }
      );
    }

    // 3. Insert into Supabase `public.news_articles`
    const tInsert = Date.now();
    const insertRes = await fetch(
      `${supabaseUrl}/rest/v1/news_articles?on_conflict=source_url`,
      {
        method: "POST",
        headers: buildSupabaseSecretHeaders(serviceRoleKey, {
          "Content-Type": "application/json",
          Prefer: "resolution=ignore-duplicates,return=representation",
        }),
        body: JSON.stringify(rowsToInsert),
      }
    );
    timingsMs.dbInsert = Date.now() - tInsert;

    if (!insertRes.ok) {
      const errBody = await insertRes.text();
      timingsMs.total = Date.now() - t0;
      return NextResponse.json(
        {
          ok: false,
          timingsMs,
          error: `บันทึกข่าวลง Supabase ไม่สำเร็จ (HTTP ${insertRes.status}): ${errBody.slice(0, 260)}`,
        },
        { status: 500 }
      );
    }

    const inserted = (await insertRes.json()) as {
      id: string;
      slug: string;
      title: string;
    }[];

    try {
      revalidatePath("/news");
    } catch {
      // Non-fatal
    }

    timingsMs.total = Date.now() - t0;
    return NextResponse.json({
      ok: true,
      inserted: inserted.length,
      modelUsed,
      timingsMs,
      articles: inserted.map((a) => ({ slug: a.slug, title: a.title })),
    });
  } catch (err) {
    timingsMs.total = Date.now() - t0;
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json(
      {
        ok: false,
        timingsMs,
        error: `Unhandled server error ใน /api/cron/fetch-news: ${msg.slice(0, 300)}`,
      },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  return handleFetchNews(request);
}

export async function POST(request: NextRequest) {
  return handleFetchNews(request);
}
