import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { GoogleGenAI } from "@google/genai";

export const runtime = "nodejs";
export const maxDuration = 60;

const ADMIN_UID = "68ab4b95-03d3-46f8-b40c-38c479ad5f41";
const ADMIN_EMAIL = "snuktz89@gmail.com";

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

  // 1. Verify Bearer token from logged-in Admin browser session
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

  // 2. Fallback: verify Supabase Auth SSR session cookies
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
    name: "PC Gamer",
    url: "https://www.pcgamer.com/rss/",
    defaultCategory: "general",
  },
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
];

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

function extractImageFromItem(block: string, rawDescription: string): string | null {
  const mediaMatch =
    block.match(/<media:(?:content|thumbnail)[^>]+url=["']([^"']+)["']/i) ??
    block.match(/<enclosure[^>]+url=["']([^"']+)["'][^>]*type=["']image\//i) ??
    block.match(/<enclosure[^>]+type=["']image\/[^"']*["'][^>]+url=["']([^"']+)["']/i) ??
    decodeXmlEntities(rawDescription).match(/<img[^>]+src=["'](https?:\/\/[^"']+)["']/i);

  const url = mediaMatch?.[1]?.trim();
  if (url && /^https?:\/\//i.test(url)) {
    return url;
  }
  return null;
}

function parseRssXml(xml: string, source: RssSource): RawFeedItem[] {
  const items: RawFeedItem[] = [];
  const itemMatches = xml.match(/<item\b[\s\S]*?<\/item>/gi) ?? [];

  for (const block of itemMatches.slice(0, 8)) {
    const rawTitle = extractTag(block, "title");
    const rawLink = extractTag(block, "link");
    const rawDesc =
      extractTag(block, "description") || extractTag(block, "content:encoded");
    const rawDate = extractTag(block, "pubDate") || extractTag(block, "dc:date");

    const title = stripHtml(rawTitle);
    const link = decodeXmlEntities(rawLink).trim();
    if (!title || !/^https?:\/\//i.test(link)) continue;

    const snippet = stripHtml(rawDesc).slice(0, 480);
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
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(source.url, {
      method: "GET",
      headers: {
        "User-Agent": "SIAM-GameHub-NewsBot/1.0 (+https://www.siamgamehub.com)",
        Accept: "application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.8",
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
    throw new Error("Gemini response did not contain a JSON array");
  }
  return JSON.parse(cleaned.slice(start, end + 1)) as GeminiNewsScoop[];
}

async function summarizeItemsWithGemini(
  items: RawFeedItem[],
  apiKey: string
): Promise<GeminiNewsScoop[]> {
  const client = new GoogleGenAI({ apiKey });

  const inputPayload = items.map((item, index) => ({
    index,
    source: item.sourceName,
    headline: item.title,
    snippet: item.snippet,
  }));

  const prompt = `คุณคือบรรณาธิการข่าวเกมของแพลตฟอร์ม SIAM (www.siamgamehub.com)
งานของคุณคือรับรายการหัวข้อข่าวและคำโปรยสั้นๆ ภาษาอังกฤษด้านล่าง แล้วเรียบเรียงใหม่เป็น "สกู๊ปข่าวเกมภาษาไทย" ที่อ่านสนุก กระชับ เป็นธรรมชาติสำหรับเกมเมอร์ไทย

กฎเคร่งครัด:
1. ห้ามแปลหรือคัดลอกบทความต้นฉบับแบบคำต่อคำ ให้เรียบเรียงสรุปประเด็นสำคัญใหม่ทั้งหมด
2. แต่ละข่าวต้องมี:
   - "index": ตัวเลขลำดับตรงกับข้อมูลต้นทาง
   - "title": พาดหัวข่าวภาษาไทยที่คมชัด ดึงดูดความสนใจ ไม่เกิน 130 ตัวอักษร
   - "summary": สกู๊ปสรุปภาษาไทยความยาว 3–4 ประโยค แล้วขึ้นบรรทัดใหม่สรุปจุดเด่น 2–3 ข้อโดยขึ้นต้นแต่ละข้อด้วย "• "
   - "category": เลือก 1 ค่าจาก "featured", "breaking", "indie", "thai", "general" (ถ้าเกี่ยวกับเกมอินดี้เลือก "indie", ถ้าเกี่ยวกับเกมไทย/สตูดิโอไทยเลือก "thai")
   - "is_featured": true เฉพาะข่าวที่น่าสนใจที่สุดเพียง 1 ข่าวในชุดนี้ (ที่เหลือ false)
   - "is_breaking": true เฉพาะข่าวด่วนสำคัญจริงๆ (เช่น เปิดตัวเกมใหม่ใหญ่ๆ, ประกาศวันวางจำหน่าย, แพตช์ใหญ่ หรือข่าวด่วนวงการเกม) อย่างมาก 1–2 ข่าว
3. ตอบกลับเป็น JSON Array เท่านั้น ห้ามมีข้อความอธิบายเพิ่มเติม

รายการข่าวต้นทาง:
${JSON.stringify(inputPayload, null, 2)}`;

  const interaction = await client.interactions.create({
    model: "gemini-helium",
    input: prompt,
    store: false,
  });

  const text = interaction.output_text ?? "";
  return extractJsonArray(text);
}

async function handleFetchNews(request: NextRequest) {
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
      { error: "Unauthorized: ต้องใช้ CRON_SECRET หรือสิทธิ์ล็อกอิน Admin เท่านั้น" },
      { status: 401 }
    );
  }

  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const geminiApiKey = process.env.GEMINI_API_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    return NextResponse.json(
      {
        error:
          "ขาด Environment Variable: SUPABASE_SERVICE_ROLE_KEY (กรุณาเพิ่มใน Vercel → Settings → Environment Variables แล้ว Redeploy)",
      },
      { status: 500 }
    );
  }

  if (!geminiApiKey) {
    return NextResponse.json(
      {
        error:
          "ขาด Environment Variable: GEMINI_API_KEY (กรุณาเพิ่มใน Vercel → Settings → Environment Variables แล้ว Redeploy)",
      },
      { status: 500 }
    );
  }

  // 1. Fetch RSS feeds in parallel
  const feedResults = await Promise.all(RSS_SOURCES.map(fetchSourceFeed));
  const rawCombined: RawFeedItem[] = [];
  const maxPerFeed = 4;
  for (let i = 0; i < maxPerFeed; i++) {
    for (const list of feedResults) {
      if (list[i]) rawCombined.push(list[i]);
    }
  }

  // Deduplicate within fetched batch by URL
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
      message: "No RSS items retrieved from feeds",
    });
  }

  // 2. Check existing source_url values in Supabase so we skip already-saved news
  const existingRes = await fetch(
    `${supabaseUrl}/rest/v1/news_articles?select=source_url&order=created_at.desc&limit=200`,
    {
      method: "GET",
      headers: {
        apikey: serviceRoleKey,
        Authorization: `Bearer ${serviceRoleKey}`,
        Accept: "application/json",
      },
      cache: "no-store",
    }
  );

  const existingUrls = new Set<string>();
  if (existingRes.ok) {
    const rows = (await existingRes.json()) as { source_url: string }[];
    for (const r of rows) existingUrls.add(r.source_url);
  }

  const newCandidates = uniqueBatch
    .filter((item) => !existingUrls.has(item.link))
    .slice(0, 6);

  if (newCandidates.length === 0) {
    return NextResponse.json({
      ok: true,
      inserted: 0,
      skipped: uniqueBatch.length,
      message: "All latest RSS articles already exist in Supabase",
    });
  }

  // 3. Rewrite into original Thai scoops via Gemini API (gemini-helium)
  let scoops: GeminiNewsScoop[];
  try {
    scoops = await summarizeItemsWithGemini(newCandidates, geminiApiKey);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Gemini API error";
    return NextResponse.json(
      { error: `Failed to summarize news with Gemini: ${msg}` },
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
    return NextResponse.json({
      ok: true,
      inserted: 0,
      message: "Gemini produced no valid news rows",
    });
  }

  // 4. Insert deduplicated rows into Supabase `public.news_articles`
  const insertRes = await fetch(
    `${supabaseUrl}/rest/v1/news_articles?on_conflict=source_url`,
    {
      method: "POST",
      headers: {
        apikey: serviceRoleKey,
        Authorization: `Bearer ${serviceRoleKey}`,
        "Content-Type": "application/json",
        Prefer: "resolution=ignore-duplicates,return=representation",
      },
      body: JSON.stringify(rowsToInsert),
    }
  );

  if (!insertRes.ok) {
    const errBody = await insertRes.text();
    return NextResponse.json(
      { error: `Supabase insert failed (${insertRes.status}): ${errBody}` },
      { status: 500 }
    );
  }

  const inserted = (await insertRes.json()) as { id: string; slug: string; title: string }[];

  try {
    revalidatePath("/news");
  } catch {
    // Non-fatal
  }

  return NextResponse.json({
    ok: true,
    inserted: inserted.length,
    articles: inserted.map((a) => ({ slug: a.slug, title: a.title })),
  });
}

export async function GET(request: NextRequest) {
  return handleFetchNews(request);
}

export async function POST(request: NextRequest) {
  return handleFetchNews(request);
}
