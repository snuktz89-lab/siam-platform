import { getBrowserSupabaseClient, supabaseConfig } from "@/lib/supabase";

export type ForumCategory = "general" | "devlog" | "feedback" | "team";
export type ForumCategoryFilter = "all" | ForumCategory;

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

export interface ForumPost {
  id: string;
  title: string;
  content: string;
  category: ForumCategory;
  user_id: string;
  author_name: string;
  author_avatar: string | null;
  created_at: string;
  updated_at: string;
  comment_count: number;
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

interface RawPostRow {
  id: string;
  title: string;
  content: string;
  category: ForumCategory;
  user_id: string;
  author_name: string;
  author_avatar: string | null;
  created_at: string;
  updated_at: string;
  forum_comments?: { count: number }[];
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
 * Fetches latest forum posts with comment counts via Supabase PostgREST.
 * Works cleanly in both Server Components and Client Components.
 */
export async function fetchForumPosts(): Promise<ForumPost[]> {
  if (!supabaseConfig.isConfigured) return [];

  const select =
    "id,title,content,category,user_id,author_name,author_avatar,created_at,updated_at,forum_comments(count)";
  const endpoint = `${supabaseConfig.url}/rest/v1/forum_posts?select=${encodeURIComponent(select)}&order=created_at.desc&limit=100`;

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
    const rows = (await res.json()) as RawPostRow[];
    return rows.map((row) => ({
      id: row.id,
      title: row.title,
      content: row.content,
      category: row.category,
      user_id: row.user_id,
      author_name: row.author_name || "สมาชิก SIAM",
      author_avatar: row.author_avatar ?? null,
      created_at: row.created_at,
      updated_at: row.updated_at,
      comment_count: row.forum_comments?.[0]?.count ?? 0,
    }));
  } catch {
    return [];
  }
}

/**
 * Fetches a single forum post and all its comments via Supabase PostgREST.
 */
export async function fetchForumThread(id: string): Promise<{
  post: ForumPost | null;
  comments: ForumComment[];
}> {
  if (!supabaseConfig.isConfigured || !id) {
    return { post: null, comments: [] };
  }

  // Basic UUID format check to avoid noisy 400 errors on invalid slugs
  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
  ) {
    return { post: null, comments: [] };
  }

  const headers = {
    apikey: supabaseConfig.anonKey,
    Accept: "application/json",
  };

  try {
    const [postRes, commentsRes] = await Promise.all([
      fetch(
        `${supabaseConfig.url}/rest/v1/forum_posts?id=eq.${encodeURIComponent(id)}&select=id,title,content,category,user_id,author_name,author_avatar,created_at,updated_at`,
        { method: "GET", headers, cache: "no-store" }
      ),
      fetch(
        `${supabaseConfig.url}/rest/v1/forum_comments?post_id=eq.${encodeURIComponent(id)}&select=id,post_id,user_id,author_name,author_avatar,content,created_at&order=created_at.asc`,
        { method: "GET", headers, cache: "no-store" }
      ),
    ]);

    if (!postRes.ok) return { post: null, comments: [] };
    const postRows = (await postRes.json()) as RawPostRow[];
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
