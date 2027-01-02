import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import { MOCK_GAMES, UPCOMING_IN_DEV_SPOTLIGHT } from "@/data/mockGames";
import type {
  AuthUser,
  Game,
  GameBadge,
  GameCategory,
  OrderStatus,
  Platform,
} from "@/types/game";

/**
 * Supabase Browser Client & Auth/REST Helpers (Free Tier Ready)
 *
 * When NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are unset,
 * `getBrowserSupabaseClient()` returns `null` cleanly so the live demo runs
 * with zero crashes and falls back to mock data.
 */

export const supabaseConfig = {
  url: (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").replace(/\/+$/, ""),
  anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
  isConfigured: Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ),
};

export function getDataSourceMode(): "supabase" | "mock" {
  return supabaseConfig.isConfigured ? "supabase" : "mock";
}

let browserClient: SupabaseClient | null = null;

export function getBrowserSupabaseClient(): SupabaseClient | null {
  if (!supabaseConfig.isConfigured) return null;
  if (!browserClient) {
    browserClient = createBrowserClient(
      supabaseConfig.url,
      supabaseConfig.anonKey
    ) as unknown as SupabaseClient;
  }
  return browserClient;
}

export function mapSupabaseUser(user: User): AuthUser {
  const meta = user.user_metadata as
    | {
        full_name?: string;
        name?: string;
        display_name?: string;
        avatar_url?: string;
      }
    | undefined;
  const email = user.email ?? "";
  const emailPrefix = email ? email.split("@")[0] : "Player";
  const displayName =
    meta?.display_name || meta?.full_name || meta?.name || emailPrefix;

  const words = displayName.trim().split(/\s+/).filter(Boolean);
  let avatarInitials = "PL";
  if (words.length >= 2) {
    avatarInitials = `${words[0][0] ?? ""}${words[1][0] ?? ""}`.toUpperCase();
  } else if (displayName.length >= 2) {
    avatarInitials = displayName.slice(0, 2).toUpperCase();
  } else if (displayName.length === 1) {
    avatarInitials = displayName.toUpperCase();
  }

  return {
    id: user.id,
    displayName,
    email,
    avatarInitials,
    avatarUrl: meta?.avatar_url,
  };
}

export interface SupabasePublicGameRow {
  id: string;
  slug: string;
  title: string;
  thai_title: string | null;
  tagline: string | null;
  description: string | null;
  developer: string | null;
  developer_location: string | null;
  release_date: string | null;
  file_size: string | null;
  play_url: string | null;
  cover_image_url: string | null;
  screenshot_urls: string[] | null;
  cover_image: string | null;
  banner_image: string | null;
  platforms: string[] | null;
  categories: string[] | null;
  badges: string[] | null;
  price_thb: number | null;
  has_webgl_demo: boolean | null;
  webgl_demo_url: string | null;
  open_external: boolean | null;
  has_in_game_purchases: boolean | null;
  is_featured: boolean | null;
  is_ai_assisted: boolean | null;
  status: string;
  created_at: string;
}

const VALID_BADGES = new Set<GameBadge>([
  "WebGL",
  "THAI DEV",
  "NEW",
  "AI-ASSISTED",
  "EARLY ACCESS",
  "IN DEVELOPMENT",
]);

const VALID_GAME_CATEGORIES = new Set<Exclude<GameCategory, "All">>([
  "WebGL Demo",
  "Action",
  "Dark Fantasy",
  "AI-Assisted",
  "In Development",
  "Free",
]);

const VALID_PLATFORMS = new Set<Platform>(["Windows", "WebGL", "macOS"]);

const FALLBACK_COVER = "/images/games/krung-thep-eclipse.jpg";

export function mapSupabaseGameRow(row: SupabasePublicGameRow): Game {
  const cover =
    row.cover_image_url?.trim() || row.cover_image?.trim() || FALLBACK_COVER;
  const banner = row.banner_image?.trim() || cover;
  const playUrl = row.play_url?.trim() || row.webgl_demo_url?.trim() || "";

  const extraShots = (row.screenshot_urls ?? [])
    .map((u) => u.trim())
    .filter((u) => u.length > 0 && u !== cover);

  const screenshots = [
    {
      id: `${row.id}-cover`,
      url: cover,
      caption: `${row.title} — ภาพปกหลัก (Key Art)`,
    },
    ...extraShots.map((url, idx) => ({
      id: `${row.id}-shot-${idx + 1}`,
      url,
      caption: `${row.title} — ภาพตัวอย่างที่ ${idx + 1}`,
    })),
  ];

  const badges: GameBadge[] = (row.badges ?? []).filter((b): b is GameBadge =>
    VALID_BADGES.has(b as GameBadge)
  );
  if (badges.length === 0) {
    badges.push("THAI DEV", "WebGL", "NEW");
  }

  const categories: Exclude<GameCategory, "All">[] = (
    row.categories ?? []
  ).filter((c): c is Exclude<GameCategory, "All"> =>
    VALID_GAME_CATEGORIES.has(c as Exclude<GameCategory, "All">)
  );
  if (categories.length === 0) {
    categories.push("WebGL Demo", "Free");
  }

  const platforms: Platform[] = (row.platforms ?? []).filter(
    (p): p is Platform => VALID_PLATFORMS.has(p as Platform)
  );
  if (platforms.length === 0) {
    platforms.push("WebGL");
  }

  const description =
    row.description?.trim() ||
    "เกมอินดี้ฝีมือคนไทยบนพอร์ทัล SIAM กดเข้าเล่นฟรีผ่านเบราว์เซอร์ได้ทันที";
  const tagline =
    row.tagline?.trim() ||
    (description.length > 140 ? `${description.slice(0, 137)}...` : description);

  const releaseDate = row.release_date
    ? new Date(row.release_date).toLocaleDateString("th-TH", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "ใหม่ล่าสุด";

  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    thaiTitle: row.thai_title?.trim() || row.title,
    tagline,
    description,
    highlights: [
      row.open_external
        ? "เปิดเล่นตรงบนเซิร์ฟเวอร์หลักของผู้พัฒนา (แท็บใหม่) เพื่อให้ได้เล่นเวอร์ชันอัปเดตล่าสุดเสมอ"
        : "เล่นฟรีบนเบราว์เซอร์ทันทีผ่านพอร์ทัล SIAM",
      row.has_in_game_purchases
        ? "รองรับการซื้อขายไอเทมหรือส่วนเสริมภายในเกม (In-Game Purchases)"
        : "เล่นฟรี 100% ไม่มีระบบเติมเงินบังคับ",
      "ผ่านการตรวจสอบความปลอดภัยโดยทีมงาน SIAM ก่อนเปิดเผยแพร่",
    ],
    developer: row.developer?.trim() || "Thai Indie Dev",
    developerLocation: row.developer_location?.trim() || "ประเทศไทย",
    releaseDate,
    fileSize: row.file_size?.trim() || "WebGL Instant Play",
    platforms,
    categories,
    badges,
    priceTHB: 0,
    hasInGamePurchases: Boolean(row.has_in_game_purchases),
    inGamePurchaseNote: row.has_in_game_purchases
      ? "รองรับการซื้อไอเทมหรือแพ็กสนับสนุนผู้พัฒนาภายในเกม"
      : undefined,
    coverImage: cover,
    bannerImage: banner,
    screenshots,
    hasWebGLDemo: row.has_webgl_demo ?? true,
    webglDemoUrl: playUrl || `#interactive-webgl-${row.slug}`,
    openExternal: Boolean(row.open_external),
    webglThemeAccent: "#F97316",
    isFeatured: Boolean(row.is_featured),
    isAIAssisted: Boolean(row.is_ai_assisted),
    isInDevelopment:
      badges.includes("IN DEVELOPMENT") ||
      categories.includes("In Development"),
    rating: 5.0,
    reviewCount: 0,
    systemRequirements: {
      minimum: {
        os: "Chrome / Edge / Safari (WebGL 2.0)",
        processor: "Dual Core 2.0 GHz+",
        memory: "4 GB RAM",
        graphics: "WebGL 2.0 Compatible GPU",
        storage: "ไม่ต้องติดตั้ง (เล่นบนเบราว์เซอร์)",
      },
      recommended: {
        os: "Chrome / Edge เวอร์ชันล่าสุด",
        processor: "Quad Core / Apple Silicon",
        memory: "8 GB RAM",
        graphics: "Hardware Acceleration เปิดใช้งาน",
        storage: "ไม่ต้องติดตั้ง",
      },
    },
    reviews: [],
  };
}

/**
 * Fetches all public `status = 'approved'` games directly from Supabase PostgREST.
 * Explicitly selects public columns only (never `file_key` or `contact_info`).
 * Works in both Next.js Server Components and browser Client Components.
 */
export async function fetchApprovedGamesFromSupabase(): Promise<Game[]> {
  if (!supabaseConfig.isConfigured) return [];

  const select = [
    "id",
    "slug",
    "title",
    "thai_title",
    "tagline",
    "description",
    "developer",
    "developer_location",
    "release_date",
    "file_size",
    "play_url",
    "cover_image_url",
    "screenshot_urls",
    "cover_image",
    "banner_image",
    "platforms",
    "categories",
    "badges",
    "price_thb",
    "has_webgl_demo",
    "webgl_demo_url",
    "open_external",
    "has_in_game_purchases",
    "is_featured",
    "is_ai_assisted",
    "status",
    "created_at",
  ].join(",");

  const endpoint = `${supabaseConfig.url}/rest/v1/games?status=eq.approved&select=${encodeURIComponent(select)}&order=created_at.desc`;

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
    const rows = (await res.json()) as SupabasePublicGameRow[];
    return rows.map(mapSupabaseGameRow);
  } catch {
    return [];
  }
}

/**
 * Returns live Supabase `approved` games (newest on top).
 * Falls back to built-in showcase games ONLY when Supabase is not configured
 * or has zero approved games yet. Once real games are approved in Supabase,
 * fake demo games are completely hidden.
 */
export async function getMergedApprovedGames(): Promise<Game[]> {
  if (!supabaseConfig.isConfigured) {
    return [...MOCK_GAMES, ...UPCOMING_IN_DEV_SPOTLIGHT];
  }
  const liveGames = await fetchApprovedGamesFromSupabase();
  if (liveGames.length > 0) {
    const existingSlugs = new Set(liveGames.map((g) => g.slug.toLowerCase()));
    const existingTitles = new Set(
      liveGames.map((g) => g.title.trim().toLowerCase())
    );
    const extras = UPCOMING_IN_DEV_SPOTLIGHT.filter(
      (g) =>
        !existingSlugs.has(g.slug.toLowerCase()) &&
        !existingTitles.has(g.title.trim().toLowerCase())
    );
    return [...liveGames, ...extras];
  }
  return [...MOCK_GAMES, ...UPCOMING_IN_DEV_SPOTLIGHT];
}

export interface SupabaseLibraryOrder {
  id: string;
  game_id: string;
  order_ref: string;
  status: OrderStatus;
  created_at: string;
  games: {
    id: string;
    slug: string;
    title: string;
    thai_title: string;
    developer: string;
    cover_image: string;
    file_size: string;
    has_webgl_demo: boolean;
    platforms: Platform[];
  } | null;
}

export interface SupabaseUserLibraryRow {
  game_slug: string;
  added_at: string;
}

/**
 * Fetches the authenticated user's saved WebGL library slugs from `public.user_library` (RLS enforced).
 */
export async function fetchUserLibraryFromSupabase(): Promise<
  SupabaseUserLibraryRow[]
> {
  const client = getBrowserSupabaseClient();
  if (!client) return [];
  const { data, error } = await client
    .from("user_library")
    .select("game_slug, added_at")
    .order("added_at", { ascending: false });
  if (error || !data) return [];
  return data as SupabaseUserLibraryRow[];
}

/**
 * Saves a WebGL game slug into `public.user_library` for the signed-in user.
 */
export async function addUserLibraryGameInSupabase(
  userId: string,
  gameSlug: string
): Promise<boolean> {
  const client = getBrowserSupabaseClient();
  if (!client) return false;
  const { error } = await client
    .from("user_library")
    .upsert(
      { user_id: userId, game_slug: gameSlug },
      { onConflict: "user_id,game_slug" }
    );
  return !error;
}

/**
 * Removes a WebGL game slug from `public.user_library` for the signed-in user.
 */
export async function removeUserLibraryGameInSupabase(
  userId: string,
  gameSlug: string
): Promise<boolean> {
  const client = getBrowserSupabaseClient();
  if (!client) return false;
  const { error } = await client
    .from("user_library")
    .delete()
    .eq("user_id", userId)
    .eq("game_slug", gameSlug);
  return !error;
}

/**
 * Reads an active Supabase Auth access token from the active browser session.
 */
export async function getBrowserSupabaseAccessToken(): Promise<string | null> {
  const client = getBrowserSupabaseClient();
  if (!client) return null;
  const { data } = await client.auth.getSession();
  return data.session?.access_token ?? null;
}

/**
 * Fetches ONLY the signed-in user's `approved` game orders from Supabase.
 * RLS policy on `public.orders` guarantees users only receive their own rows.
 */
export async function fetchApprovedLibraryOrders(
  accessToken: string
): Promise<SupabaseLibraryOrder[]> {
  if (!supabaseConfig.isConfigured) {
    return [];
  }

  const select = [
    "id",
    "game_id",
    "order_ref",
    "status",
    "created_at",
    "games(id,slug,title,thai_title,developer,cover_image,file_size,has_webgl_demo,platforms)",
  ].join(",");

  const endpoint = `${supabaseConfig.url}/rest/v1/orders?status=eq.approved&select=${encodeURIComponent(select)}&order=created_at.desc`;

  const response = await fetch(endpoint, {
    method: "GET",
    headers: {
      apikey: supabaseConfig.anonKey,
      Authorization: `Bearer ${accessToken}`,
      Accept: "application/json",
    },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Supabase orders fetch failed (${response.status})`);
  }

  return (await response.json()) as SupabaseLibraryOrder[];
}
