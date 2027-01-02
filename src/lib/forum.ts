import { getBrowserSupabaseClient, supabaseConfig } from "@/lib/supabase";

export type ForumCategory = "general" | "devlog" | "feedback" | "team";
export type ForumCategoryFilter = "all" | ForumCategory;

export const FORUM_PAGE_SIZE = 20;

export const FORUM_CATEGORIES: {
  id: ForumCategory;
  label: string;
  shortLabel: string;
}[] = [
  { id: "general", label: "คุยทั่วไป", shortLabel: "คุยทั่วไป" },
  { id: "devlog", label: "อวดผลงาน / Devlog", shortLabel: "อวดผลงาน/Devlog" },
  { id: "feedback", label: "แจ้งบั๊ก / เสนอแนะ", shortLabel: "แจ้งบั๊ก/เสนอแนะ" },
  { id: "team", label: "หาทีม", shortLabel: "หาทีม" },
];

export const FORUM_FILTER_OPTIONS: {
  id: ForumCategoryFilter;
  label: string;
}[] = [
  { id: "all", label: "ทั้งหมด" },
  { id: "general", label: "คุยทั่วไป" },
  { id: "devlog", label: "อวดผลงาน/Devlog" },
  { id: "feedback", label: "แจ้งบั๊ก/เสนอแนะ" },
  { id: "team", label: "หาทีม" },
];

export function getForumCategoryLabel(category: string): string {
  const found = FORUM_CATEGORIES.find((c) => c.id === category);
  return found ? found.shortLabel : "คุยทั่วไป";
}

/** Lightweight card model for `/community` list (omits full `content` body). */
export interface ForumPostSummary {
  id: string;
  title: string;
  category: ForumCategory;
  user_id: string;
  author_name: string;
  author_avatar: string | null;
  created_at: string;
  updated_at: string;
  comment_count: number;
}

export interface ForumPost extends ForumPostSummary {
  content: string;
}

export interface ForumComment {
  id: string;
  post_id: string;
  user_id: string;
  author_name: string;
  author_avatar: string | null;
  content: string;
  created_at: string;
}

interface RawPostSummaryRow {
  id: string;
  title: string;
  category: ForumCategory;
  user_id: string;
  author_name: string;
  author_avatar: string | null;
  created_at: string;
  updated_at: string;
  forum_comments?: { count: number }[];
}

interface RawPostFullRow extends RawPostSummaryRow {
  content: string;
}

export function getAuthorInitials(name: string): string {
  const clean = name.trim();
  if (!clean) return "SM";
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
  }
  return clean.slice(0, 2).toUpperCase();
}

export function formatThaiDateTime(iso: string): string {
  try {
    const date = new Date(iso);
    const now = Date.now();
    const diffSec = Math.floor((now - date.getTime()) / 1000);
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
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

/**
 * Fetches a lightweight page of forum threads (no `content` column) with comment counts.
 * Uses Next.js ISR/tag caching (`revalidate: 30`) on Server Components and `no-store` for client refreshes.
 */
export async function fetchForumPostsPage(options?: {
  offset?: number;
  limit?: number;
  useCache?: boolean;
}): Promise<{ posts: ForumPostSummary[]; hasMore: boolean }> {
  if (!supabaseConfig.isConfigured) {
    return { posts: [], hasMore: false };
  }

  const offset = options?.offset ?? 0;
  const limit = options?.limit ?? FORUM_PAGE_SIZE;
  const useCache = options?.useCache ?? true;

  // Select ONLY lightweight card fields (excludes large `content` text)
  const select =
    "id,title,category,user_id,author_name,author_avatar,created_at,updated_at,forum_comments(count)";
  const endpoint = `${supabaseConfig.url}/rest/v1/forum_posts?select=${encodeURIComponent(select)}&order=created_at.desc&limit=${limit + 1}&offset=${offset}`;

  try {
    const fetchOptions: RequestInit & {
      next?: { revalidate?: number; tags?: string[] };
    } = {
      method: "GET",
      headers: {
        apikey: supabaseConfig.anonKey,
        Accept: "application/json",
      },
    };

    if (useCache) {
      fetchOptions.next = { revalidate: 30, tags: ["forum-posts"] };
    } else {
      fetchOptions.cache = "no-store";
    }

    const res = await fetch(endpoint, fetchOptions);
    if (!res.ok) return { posts: [], hasMore: false };

    const rows = (await res.json()) as RawPostSummaryRow[];
    const hasMore = rows.length > limit;
    const sliced = hasMore ? rows.slice(0, limit) : rows;

    return {
      posts: sliced.map((row) => ({
        id: row.id,
        title: row.title,
        category: row.category,
        user_id: row.user_id,
        author_name: row.author_name || "สมาชิก SIAM",
        author_avatar: row.author_avatar ?? null,
        created_at: row.created_at,
        updated_at: row.updated_at,
        comment_count: row.forum_comments?.[0]?.count ?? 0,
      })),
      hasMore,
    };
  } catch {
    return { posts: [], hasMore: false };
  }
}

/**
 * Fetches a single forum post (full `content`) and all its comments in parallel.
 */
export async function fetchForumThread(
  id: string,
  useCache = true
): Promise<{
  post: ForumPost | null;
  comments: ForumComment[];
}> {
  if (!supabaseConfig.isConfigured || !id) {
    return { post: null, comments: [] };
  }

  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
  ) {
    return { post: null, comments: [] };
  }

  const headers = {
    apikey: supabaseConfig.anonKey,
    Accept: "application/json",
  };

  const fetchOpts: RequestInit & {
    next?: { revalidate?: number; tags?: string[] };
  } = useCache
    ? {
        method: "GET",
        headers,
        next: { revalidate: 30, tags: ["forum-posts", `forum-post-${id}`] },
      }
    : { method: "GET", headers, cache: "no-store" };

  try {
    const [postRes, commentsRes] = await Promise.all([
      fetch(
        `${supabaseConfig.url}/rest/v1/forum_posts?id=eq.${encodeURIComponent(id)}&select=id,title,content,category,user_id,author_name,author_avatar,created_at,updated_at`,
        fetchOpts
      ),
      fetch(
        `${supabaseConfig.url}/rest/v1/forum_comments?post_id=eq.${encodeURIComponent(id)}&select=id,post_id,user_id,author_name,author_avatar,content,created_at&order=created_at.asc`,
        fetchOpts
      ),
    ]);

    if (!postRes.ok) return { post: null, comments: [] };
    const postRows = (await postRes.json()) as RawPostFullRow[];
    const row = postRows[0];
    if (!row) return { post: null, comments: [] };

    const comments = commentsRes.ok
      ? ((await commentsRes.json()) as ForumComment[])
      : [];

    return {
      post: {
        id: row.id,
        title: row.title,
        content: row.content,
        category: row.category,
        user_id: row.user_id,
        author_name: row.author_name || "สมาชิก SIAM",
        author_avatar: row.author_avatar ?? null,
        created_at: row.created_at,
        updated_at: row.updated_at,
        comment_count: comments.length,
      },
      comments,
    };
  } catch {
    return { post: null, comments: [] };
  }
}

export async function createForumPost(input: {
  title: string;
  content: string;
  category: ForumCategory;
  userId: string;
  authorName: string;
  authorAvatar?: string | null;
}): Promise<{ post: ForumPost | null; error: string | null }> {
  const supabase = getBrowserSupabaseClient();
  if (!supabase) return { post: null, error: "Supabase ยังไม่ได้ตั้งค่า" };

  const { data, error } = await supabase
    .from("forum_posts")
    .insert({
      title: input.title.trim(),
      content: input.content.trim(),
      category: input.category,
      user_id: input.userId,
      author_name: input.authorName.trim() || "สมาชิก SIAM",
      author_avatar: input.authorAvatar ?? null,
    })
    .select(
      "id,title,content,category,user_id,author_name,author_avatar,created_at,updated_at"
    )
    .single();

  if (error || !data) {
    return { post: null, error: error?.message ?? "สร้างกระทู้ไม่สำเร็จ" };
  }

  return {
    post: { ...(data as Omit<ForumPost, "comment_count">), comment_count: 0 },
    error: null,
  };
}

export async function updateForumPost(input: {
  id: string;
  title: string;
  content: string;
  category: ForumCategory;
}): Promise<{ post: ForumPost | null; error: string | null }> {
  const supabase = getBrowserSupabaseClient();
  if (!supabase) return { post: null, error: "Supabase ยังไม่ได้ตั้งค่า" };

  const { data, error } = await supabase
    .from("forum_posts")
    .update({
      title: input.title.trim(),
      content: input.content.trim(),
      category: input.category,
    })
    .eq("id", input.id)
    .select(
      "id,title,content,category,user_id,author_name,author_avatar,created_at,updated_at"
    )
    .single();

  if (error || !data) {
    return { post: null, error: error?.message ?? "แก้ไขกระทู้ไม่สำเร็จ" };
  }

  return {
    post: { ...(data as Omit<ForumPost, "comment_count">), comment_count: 0 },
    error: null,
  };
}

export async function deleteForumPost(
  id: string
): Promise<{ error: string | null }> {
  const supabase = getBrowserSupabaseClient();
  if (!supabase) return { error: "Supabase ยังไม่ได้ตั้งค่า" };

  const { error } = await supabase.from("forum_posts").delete().eq("id", id);
  return { error: error ? error.message : null };
}

export async function createForumComment(input: {
  postId: string;
  userId: string;
  authorName: string;
  authorAvatar?: string | null;
  content: string;
}): Promise<{ comment: ForumComment | null; error: string | null }> {
  const supabase = getBrowserSupabaseClient();
  if (!supabase) return { comment: null, error: "Supabase ยังไม่ได้ตั้งค่า" };

  const { data, error } = await supabase
    .from("forum_comments")
    .insert({
      post_id: input.postId,
      user_id: input.userId,
      author_name: input.authorName.trim() || "สมาชิก SIAM",
      author_avatar: input.authorAvatar ?? null,
      content: input.content.trim(),
    })
    .select(
      "id,post_id,user_id,author_name,author_avatar,content,created_at"
    )
    .single();

  if (error || !data) {
    return { comment: null, error: error?.message ?? "ส่งคอมเมนต์ไม่สำเร็จ" };
  }

  return { comment: data as ForumComment, error: null };
}

export async function deleteForumComment(
  id: string
): Promise<{ error: string | null }> {
  const supabase = getBrowserSupabaseClient();
  if (!supabase) return { error: "Supabase ยังไม่ได้ตั้งค่า" };

  const { error } = await supabase
    .from("forum_comments")
    .delete()
    .eq("id", id);
  return { error: error ? error.message : null };
}
