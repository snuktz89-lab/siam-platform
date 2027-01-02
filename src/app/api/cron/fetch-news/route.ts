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
const MAX_NEWS_PER_RUN = 3;
const MAX_RSS_BYTES = 180_000; // Cap large feeds (e.g. 2.2MB PC Gamer RSS) to first 180KB for sub-second parsing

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

interface GeminiNewsScoop {
  index: number;
  title: string;
  summary: string;
  category: "featured" | "breaking" | "indie" | "thai" | "general";
  is_featured: boolean;
  is_breaking: boolean;
}

const RSS_SOURCES: RssSource[] = [
  {
    name: "Gematsu",
    url: "https://www.gematsu.com/feed",
    defaultCategory: "indie",
  },
  {
    name: "Steam News",
    url: "https://store.steampowered.com/feeds/news.xml",
    defaultCategory: "general",
  },
  {
    name: "PC Gamer",
    url: "https://www.pcgamer.com/rss/",
    defaultCategory: "general",
  },
];

/**
 * Builds Supabase REST auth headers supporting BOTH new `sb_secret_...` opaque keys
 * (sent via `apikey` only, per Supabase gateway docs) and legacy JWT `service_role` keys.
 */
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
      try {
        const res = await fetch(`${supabaseUrl}/auth/v1/user`, {
          method: "GET",
          headers: {
            apikey: supabaseAnonKey,
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
        });
        if (res.ok) {
          const user = (await res.json()) as { id?: string; email?: string };
          if (isVerifiedAdminUser(user)) return true;
        }
      } catch {
        // Fall through to cookie check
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

  const url = mediaMatch?.[1]?.trim();
  if (url && /^https?:\/\//i.test(url)) {
    return url;
  }
  return null;
}

function parseRssXml(xml: string, source: RssSource): RawFeedItem[] {
  const items: RawFeedItem[] = [];
  const itemMatches = xml.match(/<item\b[\s\S]*?<\/item>/gi) ?? [];

  for (const block of itemMatches.slice(0, 5)) {
    const rawTitle = extractTag(block, "title");
    const rawLink = extractTag(block, "link");
    const rawDesc =
      extractTag(block, "description") || extractTag(block, "content:encoded");
    const rawDate =
      extractTag(block, "pubDate") || extractTag(block, "dc:date");

    const title = stripHtml(rawTitle);
    const link = decodeXmlEntities(rawLink).trim();
    if (!title || !/^https?:\/\//i.test(link)) continue;

    const snippet = stripHtml(rawDesc).slice(0, 360);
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

async function readBoundedText(
  res: Response,
  maxBytes: number
): Promise<string> {
  if (!res.body) {
    return (await res.text()).slice(0, maxBytes);
  }
  const reader = res.body.getReader();
  const decoder = new TextDecoder("utf-8");
  let received = 0;
  let result = "";

  try {
    while (received < maxBytes) {
      const { done, value } = await reader.read();
      if (done || !value) break;
      received += value.byteLength;
      result += decoder.decode(value, { stream: true });
    }
    result += decoder.decode();
  } finally {
    try {
      await reader.cancel();
    } catch {
      // Ignore cancel errors
    }
  }
  return result;
}

async function fetchSourceFeed(source: RssSource): Promise<RawFeedItem[]> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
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
    const xml = await readBoundedText(res, MAX_RSS_BYTES);
    return parseRssXml(xml, source);
  } catch {
    return [];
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

function extractJsonArray(rawText: string): GeminiNewsScoop[] {
  const cleaned = rawText
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  const start = cleaned.indexOf("[");
  const end = cleaned.lastIndexOf("]");
  if (start === -1 || end === -1 || end <= start) {
    throw new Error(
      `Gemini ตอบกลับไม่ใช่ JSON Array (ตัวอย่างข้อความ: ${cleaned.slice(0, 140)})`
    );
  }
  return JSON.parse(cleaned.slice(start, end + 1)) as GeminiNewsScoop[];
}

async function summarizeItemsWithGemini(
  items: RawFeedItem[],
  apiKey: string
): Promise<{ scoops: GeminiNewsScoop[]; modelUsed: string }> {
  const client = new GoogleGenAI({ apiKey: apiKey.trim() });

  const inputPayload = items.map((item, index) => ({
    index,
    source: item.sourceName,
    headline: item.title,
    snippet: item.snippet,
  }));

  const prompt = `คุณคือบรรณาธิการข่าวเกมของ SIAM (www.siamgamehub.com)
เรียบเรียงหัวข้อและคำโปรยภาษาอังกฤษด้านล่างเป็นสกู๊ปข่าวเกมภาษาไทยที่อ่านสนุก กระชับ (ห้ามคัดลอกต้นฉบับคำต่อคำ)

คืนค่าเป็น JSON Array เท่านั้น แต่ละ object มีฟิลด์:
- "index": ตัวเลขลำดับตรงกับต้นทาง
- "title": พาดหัวข่าวภาษาไทยไม่เกิน 120 ตัวอักษร
- "summary": สรุปสกู๊ป 3–4 ประโยค แล้วขึ้นบรรทัดใหม่ด้วยจุดเด่น 2–3 ข้อขึ้นต้นด้วย "• "
- "category": เลือกจาก "featured", "breaking", "indie", "thai", "general"
- "is_featured": true เฉพาะข่าวเด่นที่สุด 1 ข่าว (ที่เหลือ false)
- "is_breaking": true เฉพาะข่าวด่วนสำคัญจริงๆ (อย่างมาก 1 ข่าว)

ข้อมูลต้นทาง:
${JSON.stringify(inputPayload)}`;

  // Use current fast Gemini models (gemini-helium primary, gemini-3.5-flash-lite fallback)
  const candidateModels = ["gemini-helium", "gemini-3.5-flash-lite"];
  const errors: string[] = [];

  for (const model of candidateModels) {
    try {
      const interaction = await client.interactions.create({
        model,
        input: prompt,
        store: false,
      });
      const text = interaction.output_text ?? "";
      const scoops = extractJsonArray(text);
      return { scoops, modelUsed: model };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      errors.push(`${model}: ${msg}`);
    }
  }

  throw new Error(errors.join(" | "));
}

async function handleFetchNews(request: NextRequest) {
  try {
    const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").replace(
      /\/+$/,
      ""
    );
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
    const cronSecret = process.env.CRON_SECRET;
    const authHeader = request.headers.get("authorization");

    const hasValidCronSecret = Boolean(
      cronSecret && authHeader === `Bearer ${cronSecret}`
    );
    const isVerifiedAdmin = hasValidCronSecret
      ? false
      : await verifyAdminRequest(request, supabaseUrl, supabaseAnonKey);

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

    // 1. Fetch RSS feeds in parallel (bounded bytes & 5s timeout to prevent Hobby timeouts)
    const feedResults = await Promise.all(RSS_SOURCES.map(fetchSourceFeed));
    const rawCombined: RawFeedItem[] = [];
    for (let i = 0; i < 3; i++) {
      for (const list of feedResults) {
        if (list[i]) rawCombined.push(list[i]);
      }
    }

    const seenInBatch = new Set<string>();
    const uniqueBatch: RawFeedItem[] = [];
    for (const item of rawCombined) {
      if (!seenInBatch.has(item.link)) {
        seenInBatch.add(item.link);
        uniqueBatch.push(item);
      }
    }

    if (uniqueBatch.length === 0) {
      return NextResponse.json({
        ok: true,
        inserted: 0,
        message: "ไม่สามารถดึงรายการข่าวจาก RSS Feed ต้นทางได้ในขณะนี้",
      });
    }

    // 2. Check existing source_url values in Supabase (works with both sb_secret_... and legacy JWT)
    const existingRes = await fetch(
      `${supabaseUrl}/rest/v1/news_articles?select=source_url&order=created_at.desc&limit=200`,
      {
        method: "GET",
        headers: buildSupabaseSecretHeaders(serviceRoleKey),
        cache: "no-store",
      }
    );

    if (!existingRes.ok) {
      const errBody = await existingRes.text();
      return NextResponse.json(
        {
          ok: false,
          error: `เชื่อมต่อ Supabase (อ่าน news_articles) ไม่สำเร็จ (HTTP ${existingRes.status}): ${errBody.slice(0, 260)}`,
        },
        { status: 500 }
      );
    }

    const existingUrls = new Set<string>();
    const existingRows = (await existingRes.json()) as { source_url: string }[];
    for (const r of existingRows) existingUrls.add(r.source_url);

    const newCandidates = uniqueBatch
      .filter((item) => !existingUrls.has(item.link))
      .slice(0, MAX_NEWS_PER_RUN);

    if (newCandidates.length === 0) {
      return NextResponse.json({
        ok: true,
        inserted: 0,
        skipped: uniqueBatch.length,
        message: "ข่าวล่าสุดทั้งหมดมีอยู่ในระบบแล้ว (ไม่มีข่าวใหม่เพิ่ม)",
      });
    }

    // 3. Rewrite into original Thai scoops via Gemini API (max 3 articles per run)
    let scoops: GeminiNewsScoop[];
    let modelUsed = "";
    try {
      const res = await summarizeItemsWithGemini(newCandidates, geminiApiKey);
      scoops = res.scoops;
      modelUsed = res.modelUsed;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      return NextResponse.json(
        {
          ok: false,
          error: `Gemini API สรุปข่าวไม่สำเร็จ: ${msg.slice(0, 350)}`,
        },
        { status: 502 }
      );
    }

    const validCategories = new Set([
      "featured",
      "breaking",
      "indie",
      "thai",
      "general",
    ]);

    const rowsToInsert = [];
    for (const scoop of scoops) {
      const src = newCandidates[scoop.index];
      if (!src) continue;
      const title = String(scoop.title ?? "").trim();
      const summary = String(scoop.summary ?? "").trim();
      if (title.length < 2 || summary.length < 10) continue;

      const category = validCategories.has(scoop.category)
        ? scoop.category
        : src.defaultCategory;

      rowsToInsert.push({
        title: title.slice(0, 240),
        slug: makeNewsSlug(src.title),
        summary,
        category,
        source_name: src.sourceName,
        source_url: src.link,
        image_url: src.imageUrl,
        is_featured: Boolean(scoop.is_featured),
        is_breaking: Boolean(scoop.is_breaking),
        published_at: src.publishedAt,
      });
    }

    if (rowsToInsert.length === 0) {
      return NextResponse.json(
        {
          ok: false,
          error: "Gemini ไม่ได้ส่งข้อมูลสกู๊ปที่ถูกต้องกลับมา กรุณาลองใหม่อีกครั้ง",
        },
        { status: 502 }
      );
    }

    // 4. Insert deduplicated rows into Supabase `public.news_articles`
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

    if (!insertRes.ok) {
      const errBody = await insertRes.text();
      return NextResponse.json(
        {
          ok: false,
          error: `บันทึกข่าวลง Supabase ไม่สำเร็จ (HTTP ${insertRes.status}): ${errBody.slice(0, 280)}`,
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

    return NextResponse.json({
      ok: true,
      inserted: inserted.length,
      modelUsed,
      articles: inserted.map((a) => ({ slug: a.slug, title: a.title })),
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json(
      {
        ok: false,
        error: `Unhandled server error ใน /api/cron/fetch-news: ${msg.slice(0, 320)}`,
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
