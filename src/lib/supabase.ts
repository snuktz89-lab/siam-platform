import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import type { AuthUser, OrderStatus, Platform } from "@/types/game";

/**
 * Supabase Browser Client & Auth/REST Helpers (Free Tier Ready)
 *
 * When NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are unset,
 * `getBrowserSupabaseClient()` returns `null` cleanly so the live demo runs
 * with zero crashes and falls back to local mock library state.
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
    | { full_name?: string; name?: string; display_name?: string; avatar_url?: string }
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
    .upsert({ user_id: userId, game_slug: gameSlug }, { onConflict: "user_id,game_slug" });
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
