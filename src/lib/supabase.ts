import type { OrderStatus, Platform } from "@/types/game";

/**
 * Supabase REST & Auth Helper (Zero-Dependency, Free Tier Ready)
 *
 * When NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are omitted,
 * the storefront runs seamlessly on mock data (`src/data/mockGames.ts`).
 * Once configured, `/library` fetches the authenticated user's approved orders
 * via Supabase PostgREST (enforced by RLS) and requests signed R2 download URLs
 * from `/api/download/[gameId]`.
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

/**
 * Reads an active Supabase Auth access token from browser storage (if signed in).
 * Supports standard `@supabase/supabase-js` v2 localStorage keys (`sb-<ref>-auth-token`).
 */
export function getBrowserSupabaseAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    for (let i = 0; i < window.localStorage.length; i++) {
      const key = window.localStorage.key(i);
      if (!key || !key.startsWith("sb-") || !key.endsWith("-auth-token")) {
        continue;
      }
      const raw = window.localStorage.getItem(key);
      if (!raw) continue;
      const parsed = JSON.parse(raw) as
        | { access_token?: string; currentSession?: { access_token?: string } }
        | null;
      const token =
        parsed?.access_token ?? parsed?.currentSession?.access_token ?? null;
      if (token) return token;
    }
  } catch {
    // Ignore storage access errors
  }
  return null;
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
