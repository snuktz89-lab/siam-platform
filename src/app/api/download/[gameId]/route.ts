import { NextRequest, NextResponse } from "next/server";
import { createR2SignedDownloadUrl } from "@/lib/r2";

const DOWNLOAD_TTL_SECONDS = 600; // 10 minutes

interface SupabaseUserResponse {
  id: string;
  email?: string;
}

interface ApprovedOrderWithGame {
  id: string;
  order_ref: string;
  status: string;
  games: {
    id: string;
    slug: string;
    title: string;
    file_key: string;
    file_size: string;
  } | null;
}

function extractAccessToken(request: NextRequest): string | null {
  const authHeader = request.headers.get("authorization");
  if (authHeader?.toLowerCase().startsWith("bearer ")) {
    const token = authHeader.slice(7).trim();
    if (token) return token;
  }

  // Fallback: check standard Supabase SSR auth cookie if present
  const directCookie = request.cookies.get("sb-access-token")?.value;
  if (directCookie) return directCookie;

  for (const cookie of request.cookies.getAll()) {
    if (cookie.name.startsWith("sb-") && cookie.name.endsWith("-auth-token")) {
      try {
        const raw = cookie.value.startsWith("base64-")
          ? Buffer.from(cookie.value.slice(7), "base64").toString("utf8")
          : cookie.value;
        const parsed = JSON.parse(raw) as
          | { access_token?: string }
          | [string, ...unknown[]];
        if (Array.isArray(parsed) && typeof parsed[0] === "string") {
          return parsed[0];
        }
        if (!Array.isArray(parsed) && parsed?.access_token) {
          return parsed.access_token;
        }
      } catch {
        // Ignore malformed cookie
      }
    }
  }

  return null;
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ gameId: string }> }
) {
  const { gameId } = await context.params;
  if (!gameId || gameId.length > 128) {
    return NextResponse.json(
      { error: "Invalid gameId parameter." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").replace(/\/+$/, "");
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";

  if (!supabaseUrl || !supabaseAnonKey || !supabaseServiceKey) {
    return NextResponse.json(
      {
        error:
          "Download gateway requires Supabase environment variables (NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY).",
      },
      { status: 403, headers: { "Cache-Control": "no-store" } }
    );
  }

  // 1. Verify authenticated user session directly with Supabase Auth
  const accessToken = extractAccessToken(request);
  if (!accessToken) {
    return NextResponse.json(
      { error: "Forbidden: Authentication required to download this game." },
      { status: 403, headers: { "Cache-Control": "no-store" } }
    );
  }

  let user: SupabaseUserResponse | null = null;
  try {
    const authRes = await fetch(`${supabaseUrl}/auth/v1/user`, {
      method: "GET",
      headers: {
        apikey: supabaseAnonKey,
        Authorization: `Bearer ${accessToken}`,
      },
      cache: "no-store",
    });

    if (!authRes.ok) {
      return NextResponse.json(
        { error: "Forbidden: Invalid or expired session." },
        { status: 403, headers: { "Cache-Control": "no-store" } }
      );
    }

    user = (await authRes.json()) as SupabaseUserResponse;
  } catch {
    return NextResponse.json(
      { error: "Unable to verify session with Supabase Auth." },
      { status: 502, headers: { "Cache-Control": "no-store" } }
    );
  }

  if (!user?.id) {
    return NextResponse.json(
      { error: "Forbidden: User identity missing." },
      { status: 403, headers: { "Cache-Control": "no-store" } }
    );
  }

  // 2. Verify that this user has an `approved` order for `gameId`
  //    Uses server-only service_role key strictly to read the protected `games.file_key`
  //    after confirming exact `user_id` ownership and `status = 'approved'`.
  const queryUrl =
    `${supabaseUrl}/rest/v1/orders` +
    `?user_id=eq.${encodeURIComponent(user.id)}` +
    `&game_id=eq.${encodeURIComponent(gameId)}` +
    `&status=eq.approved` +
    `&select=${encodeURIComponent("id,order_ref,status,games(id,slug,title,file_key,file_size)")}` +
    `&limit=1`;

  let approvedOrder: ApprovedOrderWithGame | null = null;
  try {
    const orderRes = await fetch(queryUrl, {
      method: "GET",
      headers: {
        apikey: supabaseServiceKey,
        Authorization: `Bearer ${supabaseServiceKey}`,
        Accept: "application/json",
      },
      cache: "no-store",
    });

    if (!orderRes.ok) {
      return NextResponse.json(
        { error: "Failed to verify purchase order." },
        { status: 502, headers: { "Cache-Control": "no-store" } }
      );
    }

    const rows = (await orderRes.json()) as ApprovedOrderWithGame[];
    approvedOrder = rows[0] ?? null;
  } catch {
    return NextResponse.json(
      { error: "Database lookup failed while verifying order." },
      { status: 502, headers: { "Cache-Control": "no-store" } }
    );
  }

  if (!approvedOrder || approvedOrder.status !== "approved" || !approvedOrder.games?.file_key) {
    return NextResponse.json(
      { error: "Forbidden: No approved order found for this game." },
      { status: 403, headers: { "Cache-Control": "no-store" } }
    );
  }

  // 3. Issue a short-lived (10-minute) Cloudflare R2 Signed URL
  const signed = await createR2SignedDownloadUrl(
    approvedOrder.games.file_key,
    DOWNLOAD_TTL_SECONDS
  );

  return NextResponse.json(
    {
      gameId: approvedOrder.games.id,
      title: approvedOrder.games.title,
      fileSize: approvedOrder.games.file_size,
      orderRef: approvedOrder.order_ref,
      downloadUrl: signed.downloadUrl,
      expiresInSeconds: signed.expiresInSeconds,
      expiresAt: signed.expiresAt,
      provider: signed.provider,
    },
    {
      status: 200,
      headers: {
        "Cache-Control": "private, no-store, max-age=0",
      },
    }
  );
}
