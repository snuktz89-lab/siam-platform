"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  MessageSquare,
  Plus,
  Search,
  X,
  Send,
  Loader2,
  Users,
  Clock,
  RefreshCw,
} from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import { revalidateForumCache } from "@/app/community/actions";
import {
  FORUM_CATEGORIES,
  FORUM_FILTER_OPTIONS,
  FORUM_PAGE_SIZE,
  createForumPost,
  fetchForumPostsPage,
  formatThaiDateTime,
  getAuthorInitials,
  getForumCategoryLabel,
  type ForumCategory,
  type ForumCategoryFilter,
  type ForumPostSummary,
} from "@/lib/forum";

interface CommunityListClientProps {
  initialPosts: ForumPostSummary[];
  initialHasMore: boolean;
}

function getCategoryBadgeStyle(category: ForumCategory): string {
  switch (category) {
    case "devlog":
      return "border-[#F97316]/50 bg-[#F97316]/15 text-[#F97316]";
    case "feedback":
      return "border-amber-500/40 bg-amber-500/10 text-amber-300";
    case "team":
      return "border-emerald-500/40 bg-emerald-500/10 text-emerald-300";
    default:
      return "border-[#27272A] bg-[#09090B] text-[#D4D4D8]";
  }
}

export function CommunityListClient({
  initialPosts,
  initialHasMore,
}: CommunityListClientProps) {
  const router = useRouter();
  const { user, openAuthModal, showToast } = useStore();

  const [posts, setPosts] = useState<ForumPostSummary[]>(initialPosts);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [loadingMore, setLoadingMore] = useState(false);
  const [selectedCategory, setSelectedCategory] =
    useState<ForumCategoryFilter>("all");
  const [query, setQuery] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  // New Post Modal state
  const [composerOpen, setComposerOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState<ForumCategory>("general");
  const [newContent, setNewContent] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const filteredPosts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((post) => {
      const matchesCat =
        selectedCategory === "all" || post.category === selectedCategory;
      const matchesQuery =
        !q ||
        post.title.toLowerCase().includes(q) ||
        post.author_name.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [posts, selectedCategory, query]);

  const handleOpenComposer = () => {
    if (!user) {
      showToast("กรุณาเข้าสู่ระบบด้วย Google ก่อนตั้งกระทู้ใหม่");
      openAuthModal();
      return;
    }
    setFormError(null);
    setComposerOpen(true);
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    const { posts: fresh, hasMore: more } = await fetchForumPostsPage({
      offset: 0,
      limit: FORUM_PAGE_SIZE,
      useCache: false,
    });
    setPosts(fresh);
    setHasMore(more);
    setRefreshing(false);
  };

  const handleLoadMore = async () => {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);
    const { posts: nextPage, hasMore: more } = await fetchForumPostsPage({
      offset: posts.length,
      limit: FORUM_PAGE_SIZE,
      useCache: false,
    });
    setPosts((prev) => {
      const existingIds = new Set(prev.map((p) => p.id));
      const uniqueNew = nextPage.filter((p) => !existingIds.has(p.id));
      return [...prev, ...uniqueNew];
    });
    setHasMore(more);
    setLoadingMore(false);
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!user) {
      showToast("กรุณาเข้าสู่ระบบด้วย Google ก่อนตั้งกระทู้ใหม่");
      openAuthModal();
      return;
    }

    const title = newTitle.trim();
    const content = newContent.trim();
    if (title.length < 2) {
      setFormError("กรุณากรอกหัวข้อกระทู้อย่างน้อย 2 ตัวอักษร");
      return;
    }
    if (content.length < 2) {
      setFormError("กรุณากรอกเนื้อหากระทู้");
      return;
    }

    setSubmitting(true);
    const { post, error } = await createForumPost({
      title,
      content,
      category: newCategory,
      userId: user.id,
      authorName: user.displayName,
      authorAvatar: user.avatarUrl ?? null,
    });
    setSubmitting(false);

    if (error || !post) {
      setFormError(`ไม่สามารถตั้งกระทู้ได้: ${error ?? "เกิดข้อผิดพลาด"}`);
      return;
    }

    // Optimistic list prepend + revalidate server cache in background
    const summaryPost: ForumPostSummary = {
      id: post.id,
      title: post.title,
      category: post.category,
      user_id: post.user_id,
      author_name: post.author_name,
      author_avatar: post.author_avatar,
      created_at: post.created_at,
      updated_at: post.updated_at,
      comment_count: 0,
    };
    setPosts((prev) => [summaryPost, ...prev]);
    setNewTitle("");
    setNewContent("");
    setNewCategory("general");
    setComposerOpen(false);
    showToast("ตั้งกระทู้ใหม่เรียบร้อยแล้ว!");
    void revalidateForumCache(post.id);
    router.push(`/community/${post.id}`);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 pb-12 pt-6 sm:px-6 lg:px-8">
      {/* Header Banner */}
      <section className="rounded-[2px] border border-[#27272A] border-l-2 border-l-[#F97316] bg-[#121215] p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-[#F97316]">
              <Users className="h-3.5 w-3.5" />
              <span>SIAM COMMUNITY WEBBOARD</span>
            </div>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#FAFAFA] sm:text-3xl">
              ชุมชนผู้เล่นและนักพัฒนาเกมไทย
            </h1>
            <p className="mt-1 text-xs leading-relaxed text-[#A1A1AA] sm:text-sm">
              พูดคุยแลกเปลี่ยน อัปเดต Devlog อวดผลงาน แจ้งบั๊ก เสนอแนะฟีเจอร์ หรือหาเพื่อนร่วมทีมพัฒนาเกม
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => void handleRefresh()}
              disabled={refreshing}
              title="รีเฟรชรายการกระทู้"
              className="inline-flex h-10 items-center gap-1.5 rounded-[2px] border border-[#27272A] bg-[#09090B] px-3 text-xs font-medium text-[#A1A1AA] transition-colors hover:border-[#3F3F46] hover:text-[#FAFAFA]"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${refreshing ? "animate-spin text-[#F97316]" : ""}`}
              />
              <span className="hidden sm:inline">รีเฟรช</span>
            </button>

            <button
              type="button"
              onClick={handleOpenComposer}
              className="inline-flex h-10 items-center gap-1.5 rounded-[2px] bg-[#F97316] px-4 text-xs font-bold text-[#09090B] transition-colors hover:bg-[#EA580C] sm:text-sm"
            >
              <Plus className="h-4 w-4 stroke-[2.5]" />
              <span>ตั้งกระทู้ใหม่</span>
            </button>
          </div>
        </div>
      </section>

      {/* Filter Pills + Search */}
      <section className="mt-5 flex flex-col gap-3 border-b border-[#27272A] pb-3.5 lg:flex-row lg:items-center lg:justify-between">
        <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto">
          {FORUM_FILTER_OPTIONS.map((opt) => {
            const active = selectedCategory === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSelectedCategory(opt.id)}
                className={`shrink-0 rounded-[2px] px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? "bg-[#F97316] text-[#09090B]"
                    : "bg-[#121215] text-[#A1A1AA] hover:bg-[#1F1F23] hover:text-[#FAFAFA]"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#A1A1AA]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ค้นหาหัวข้อกระทู้, ชื่อผู้โพสต์..."
            aria-label="ค้นหากระทู้"
            className="h-9 w-full rounded-[2px] border border-[#27272A] bg-[#121215] pl-8 pr-7 text-xs text-[#FAFAFA] placeholder-[#71717A] focus:border-[#F97316] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="ล้างคำค้นหา"
              className="absolute right-2 top-1/2 -translate-y-1/2 text-[#A1A1AA] hover:text-[#FAFAFA]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </section>

      {/* Post List */}
      <section className="mt-4" aria-label="รายการกระทู้ล่าสุด">
        <div className="mb-2.5 flex items-center justify-between text-xs text-[#71717A]">
          <span>
            แสดง {filteredPosts.length} กระทู้ (โหลดหน้าละ {FORUM_PAGE_SIZE} กระทู้)
          </span>
          {!user && (
            <button
              type="button"
              onClick={openAuthModal}
              className="font-medium text-[#F97316] hover:underline"
            >
              เข้าสู่ระบบเพื่อร่วมพูดคุย
            </button>
          )}
        </div>

        {filteredPosts.length > 0 ? (
          <>
            <div className="divide-y divide-[#27272A] overflow-hidden rounded-[2px] border border-[#27272A] bg-[#121215]">
              {filteredPosts.map((post) => (
                <Link
                  key={post.id}
                  href={`/community/${post.id}`}
                  prefetch={true}
                  className="group block p-4 transition-colors hover:bg-[#18181C] sm:p-5"
                >
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center rounded-[2px] border px-2 py-0.5 text-[10px] font-bold ${getCategoryBadgeStyle(post.category)}`}
                        >
                          {getForumCategoryLabel(post.category)}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[11px] text-[#71717A]">
                          <Clock className="h-3 w-3" />
                          <span>{formatThaiDateTime(post.created_at)}</span>
                        </span>
                      </div>

                      <h2 className="mt-1.5 line-clamp-1 text-base font-bold text-[#FAFAFA] transition-colors group-hover:text-[#F97316]">
                        {post.title}
                      </h2>

                      <div className="mt-2.5 flex items-center gap-2">
                        {post.author_avatar ? (
                          <img
                            src={post.author_avatar}
                            alt={post.author_name}
                            className="h-5 w-5 rounded-[2px] object-cover"
                          />
                        ) : (
                          <span className="flex h-5 w-5 items-center justify-center rounded-[2px] bg-[#27272A] text-[10px] font-bold text-[#F97316]">
                            {getAuthorInitials(post.author_name)}
                          </span>
                        )}
                        <span className="text-xs font-medium text-[#D4D4D8]">
                          {post.author_name}
                        </span>
                      </div>
                    </div>

                    {/* Comment Count Box */}
                    <div className="flex shrink-0 items-center gap-1.5 self-start rounded-[2px] border border-[#27272A] bg-[#09090B] px-2.5 py-1.5 text-xs text-[#A1A1AA] group-hover:border-[#F97316]/40 sm:self-center">
                      <MessageSquare className="h-3.5 w-3.5 text-[#F97316]" />
                      <span className="font-semibold tabular-nums text-[#FAFAFA]">
                        {post.comment_count}
                      </span>
                      <span className="text-[11px] text-[#71717A]">ความเห็น</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>

            {hasMore && (
              <div className="mt-4 flex justify-center">
                <button
                  type="button"
                  disabled={loadingMore}
                  onClick={() => void handleLoadMore()}
                  className="inline-flex items-center gap-2 rounded-[2px] border border-[#27272A] bg-[#121215] px-5 py-2.5 text-xs font-semibold text-[#FAFAFA] transition-colors hover:border-[#F97316] hover:text-[#F97316] disabled:opacity-50"
                >
                  {loadingMore && (
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-[#F97316]" />
                  )}
                  <span>
                    {loadingMore ? "กำลังโหลดเพิ่ม..." : "โหลดกระทู้เพิ่มเติม"}
                  </span>
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="rounded-[2px] border border-[#27272A] bg-[#121215] px-6 py-14 text-center">
            <MessageSquare className="mx-auto h-8 w-8 text-[#F97316]" />
            <h2 className="mt-3 text-base font-bold text-[#FAFAFA]">
              {posts.length === 0
                ? "ยังไม่มีกระทู้ในชุมชน SIAM"
                : "ไม่พบกระทู้ที่ตรงกับตัวกรอง"}
            </h2>
            <p className="mt-1 text-xs text-[#A1A1AA]">
              {posts.length === 0
                ? "เป็นคนแรกที่เริ่มบทสนทนา อวด Devlog หรือหาเพื่อนร่วมทีมพัฒนาเกมได้เลย!"
                : "ลองเปลี่ยนหมวดหมู่หรือล้างคำค้นหา เพื่อดูกระทู้ทั้งหมด"}
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              {posts.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory("all");
                    setQuery("");
                  }}
                  className="rounded-[2px] bg-[#27272A] px-4 py-2 text-xs font-semibold text-[#FAFAFA] hover:bg-[#3F3F46]"
                >
                  แสดงกระทู้ทั้งหมด
                </button>
              )}
              <button
                type="button"
                onClick={handleOpenComposer}
                className="inline-flex items-center gap-1.5 rounded-[2px] bg-[#F97316] px-4 py-2 text-xs font-bold text-[#09090B] hover:bg-[#EA580C]"
              >
                <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
                <span>ตั้งกระทู้ใหม่</span>
              </button>
            </div>
          </div>
        )}
      </section>

      {/* New Thread Composer Modal */}
      {composerOpen && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/85 p-3 backdrop-blur-sm sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-label="ตั้งกระทู้ใหม่"
          onClick={() => setComposerOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl overflow-hidden rounded-[2px] border border-[#27272A] bg-[#121215] shadow-2xl shadow-black/90"
          >
            <div className="flex items-center justify-between border-b border-[#27272A] bg-[#09090B] px-4 py-3">
              <h2 className="text-sm font-bold text-[#FAFAFA]">
                ตั้งกระทู้ใหม่ในชุมชน SIAM
              </h2>
              <button
                type="button"
                onClick={() => setComposerOpen(false)}
                aria-label="ปิดหน้าต่าง"
                className="rounded-[2px] p-1 text-[#A1A1AA] hover:bg-[#27272A] hover:text-[#FAFAFA]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreatePost} className="space-y-4 p-5">
              {formError && (
                <div className="rounded-[2px] border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                  {formError}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#FAFAFA]">
                  หมวดหมู่กระทู้
                </label>
                <div className="mt-1.5 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                  {FORUM_CATEGORIES.map((cat) => {
                    const active = newCategory === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setNewCategory(cat.id)}
                        className={`rounded-[2px] border px-2.5 py-2 text-xs font-semibold transition-colors ${
                          active
                            ? "border-[#F97316] bg-[#F97316] text-[#09090B]"
                            : "border-[#27272A] bg-[#09090B] text-[#A1A1AA] hover:text-[#FAFAFA]"
                        }`}
                      >
                        {cat.shortLabel}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label
                  htmlFor="forum-new-title"
                  className="block text-xs font-semibold text-[#FAFAFA]"
                >
                  หัวข้อกระทู้ <span className="text-[#F97316]">*</span>
                </label>
                <input
                  id="forum-new-title"
                  type="text"
                  required
                  maxLength={160}
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="เช่น [Devlog] อัปเดตระบบต่อสู้ใหม่ หรือ หาเพื่อนทำเกมแนว RPG"
                  className="mt-1.5 h-10 w-full rounded-[2px] border border-[#27272A] bg-[#09090B] px-3 text-sm text-[#FAFAFA] placeholder-[#52525B] focus:border-[#F97316] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="forum-new-content"
                  className="block text-xs font-semibold text-[#FAFAFA]"
                >
                  เนื้อหา <span className="text-[#F97316]">*</span>
                </label>
                <textarea
                  id="forum-new-content"
                  rows={6}
                  required
                  maxLength={8000}
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  placeholder="เขียนรายละเอียดคำถาม ความคืบหน้าเกม ลิงก์เดโม หรือรายละเอียดที่อยากพูดคุย..."
                  className="mt-1.5 w-full resize-y rounded-[2px] border border-[#27272A] bg-[#09090B] px-3 py-2.5 text-sm leading-relaxed text-[#FAFAFA] placeholder-[#52525B] focus:border-[#F97316] focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-[#27272A] pt-3.5">
                <button
                  type="button"
                  onClick={() => setComposerOpen(false)}
                  className="rounded-[2px] bg-[#27272A] px-4 py-2 text-xs font-semibold text-[#FAFAFA] hover:bg-[#3F3F46]"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 rounded-[2px] bg-[#F97316] px-5 py-2 text-xs font-bold text-[#09090B] transition-colors hover:bg-[#EA580C] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {submitting ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Send className="h-3.5 w-3.5" />
                  )}
                  <span>{submitting ? "กำลังโพสต์..." : "โพสต์กระทู้"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
