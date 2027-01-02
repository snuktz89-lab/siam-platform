import { getBrowserSupabaseClient } from "@/lib/supabase";

export const ADMIN_EMAIL = "snuktz89@gmail.com";

export function isAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  return email.trim().toLowerCase() === ADMIN_EMAIL;
}

export type AdminGameStatus = "approved" | "pending" | "rejected";

export interface AdminGameRecord {
  id: string;
  slug: string;
  title: string;
  thai_title: string | null;
  developer: string | null;
  tagline: string | null;
  description: string | null;
  play_url: string | null;
  cover_image_url: string | null;
  cover_image: string | null;
  status: AdminGameStatus;
  has_in_game_purchases: boolean;
  is_ai_assisted: boolean;
  is_featured: boolean;
  open_external: boolean;
  badges?: string[] | null;
  categories?: string[] | null;
  created_at: string;
  contact_info?: string;
}

export interface AdminGameFormInput {
  id?: string;
  slug?: string;
  title: string;
  developer: string;
  playUrl: string;
  coverImageUrl: string;
  description: string;
  status: AdminGameStatus;
  hasInGamePurchases: boolean;
  isAiAssisted: boolean;
  isFeatured: boolean;
  openExternal: boolean;
  isInDevelopment?: boolean;
}

// Explicit column list (excludes revoked private columns `file_key` and `contact_info`)
const ADMIN_GAME_SELECT = [
  "id",
  "slug",
  "title",
  "thai_title",
  "developer",
  "tagline",
  "description",
  "play_url",
  "cover_image_url",
  "cover_image",
  "status",
  "has_in_game_purchases",
  "is_ai_assisted",
  "is_featured",
  "open_external",
  "badges",
  "categories",
  "created_at",
].join(",");

/**
 * Automatically converts Google Drive share URLs into direct renderable image URLs.
 */
export function normalizeCoverImageUrl(raw: string): string {
  const clean = raw.trim();
  if (!clean) return "";

  const fileMatch = clean.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (fileMatch?.[1]) {
    return `https://lh3.googleusercontent.com/d/${fileMatch[1]}`;
  }

  const openMatch = clean.match(/drive\.google\.com\/(?:open|uc)\?[^#]*\bid=([a-zA-Z0-9_-]+)/);
  if (openMatch?.[1]) {
    return `https://lh3.googleusercontent.com/d/${openMatch[1]}`;
  }

  return clean;
}

const MAX_COVER_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

/**
 * Uploads a cover image file (or clipboard-pasted image) directly to the
 * public Supabase Storage bucket `game-covers` and returns its public URL.
 */
export async function uploadGameCoverImage(
  file: File
): Promise<{ url: string | null; error: string | null }> {
  const supabase = getBrowserSupabaseClient();
  if (!supabase) {
    return { url: null, error: "Supabase ยังไม่ได้ตั้งค่า" };
  }

  const mime = file.type || "image/png";
  if (!ALLOWED_IMAGE_TYPES.has(mime)) {
    return {
      url: null,
      error: "รองรับเฉพาะไฟล์รูปภาพ JPG, PNG, WebP หรือ GIF เท่านั้น",
    };
  }
  if (file.size > MAX_COVER_BYTES) {
    return { url: null, error: "ขนาดไฟล์รูปภาพต้องไม่เกิน 5 MB" };
  }

  const ext =
    mime === "image/jpeg"
      ? "jpg"
      : mime === "image/webp"
        ? "webp"
        : mime === "image/gif"
          ? "gif"
          : "png";
  const uniqueName = `covers/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from("game-covers")
    .upload(uniqueName, file, {
      contentType: mime,
      cacheControl: "31536000",
      upsert: false,
    });

  if (uploadError) {
    return { url: null, error: uploadError.message };
  }

  const { data } = supabase.storage
    .from("game-covers")
    .getPublicUrl(uniqueName);

  return { url: data.publicUrl, error: null };
}

export function generateGameSlug(title: string): string {
  const ascii = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  const suffix = Math.random().toString(36).slice(2, 6);
  if (ascii.length >= 3) {
    return `${ascii}-${suffix}`;
  }
  return `siam-game-${Date.now().toString(36).slice(-5)}-${suffix}`;
}

export async function fetchAllGamesForAdmin(): Promise<{
  games: AdminGameRecord[];
  error: string | null;
}> {
  const supabase = getBrowserSupabaseClient();
  if (!supabase) {
    return { games: [], error: "Supabase ยังไม่ได้ตั้งค่า" };
  }

  const { data, error } = await supabase
    .from("games")
    .select(ADMIN_GAME_SELECT)
    .order("created_at", { ascending: false });

  if (error) {
    return { games: [], error: error.message };
  }

  const records = (data ?? []) as unknown as AdminGameRecord[];

  // Fetch admin-only submission contacts map
  const { data: contactRows } = await supabase
    .from("submission_contacts")
    .select("game_slug, contact_info");

  const contactMap = new Map<string, string>();
  if (Array.isArray(contactRows)) {
    for (const c of contactRows as { game_slug: string; contact_info: string }[]) {
      contactMap.set(c.game_slug, c.contact_info);
    }
  }

  return {
    games: records.map((rec) => ({
      ...rec,
      contact_info: contactMap.get(rec.slug),
    })),
    error: null,
  };
}

export async function saveAdminGame(input: AdminGameFormInput): Promise<{
  game: AdminGameRecord | null;
  error: string | null;
}> {
  const supabase = getBrowserSupabaseClient();
  if (!supabase) {
    return { game: null, error: "Supabase ยังไม่ได้ตั้งค่า" };
  }

  const title = input.title.trim();
  const developer = input.developer.trim() || "Thai Indie Dev";
  const playUrl = input.playUrl.trim();
  const coverUrl = normalizeCoverImageUrl(input.coverImageUrl);
  const description = input.description.trim();
  const tagline =
    description.length > 140
      ? `${description.slice(0, 137)}...`
      : description || "เกมอินดี้ฝีมือคนไทย เล่นฟรีบนเบราว์เซอร์ผ่านพอร์ทัล SIAM";

  const badges = ["THAI DEV", "WebGL"];
  if (input.isInDevelopment) {
    badges.push("IN DEVELOPMENT");
  } else {
    badges.push("NEW");
  }
  if (input.isAiAssisted) badges.push("AI-ASSISTED");

  const categories = ["WebGL Demo", "Free"];
  if (input.isAiAssisted) categories.push("AI-Assisted");
  if (input.isInDevelopment) categories.push("In Development");

  const payload = {
    title,
    thai_title: title,
    developer,
    tagline,
    description,
    play_url: playUrl,
    webgl_demo_url: playUrl,
    cover_image_url: coverUrl,
    cover_image: coverUrl,
    banner_image: coverUrl,
    status: input.status,
    has_webgl_demo: true,
    has_in_game_purchases: input.hasInGamePurchases,
    is_ai_assisted: input.isAiAssisted,
    is_featured: input.isFeatured,
    open_external: input.openExternal,
    platforms: ["WebGL"],
    categories,
    badges,
    price_thb: 0,
  };

  if (input.id) {
    const { data, error } = await supabase
      .from("games")
      .update(payload)
      .eq("id", input.id)
      .select(ADMIN_GAME_SELECT)
      .single();

    if (error) {
      return { game: null, error: error.message };
    }
    return { game: data as unknown as AdminGameRecord, error: null };
  }

  const slug = input.slug?.trim() || generateGameSlug(title);
  const { data, error } = await supabase
    .from("games")
    .insert({ ...payload, slug })
    .select(ADMIN_GAME_SELECT)
    .single();

  if (error) {
    return { game: null, error: error.message };
  }
  return { game: data as unknown as AdminGameRecord, error: null };
}

export async function updateAdminGameStatus(
  id: string,
  status: AdminGameStatus
): Promise<{ error: string | null }> {
  const supabase = getBrowserSupabaseClient();
  if (!supabase) return { error: "Supabase ยังไม่ได้ตั้งค่า" };

  const { error } = await supabase
    .from("games")
    .update({ status })
    .eq("id", id);

  return { error: error ? error.message : null };
}

export async function deleteAdminGame(
  id: string,
  slug?: string
): Promise<{ error: string | null }> {
  const supabase = getBrowserSupabaseClient();
  if (!supabase) return { error: "Supabase ยังไม่ได้ตั้งค่า" };

  const { error } = await supabase.from("games").delete().eq("id", id);
  if (!error && slug) {
    await supabase.from("submission_contacts").delete().eq("game_slug", slug);
  }
  return { error: error ? error.message : null };
}
