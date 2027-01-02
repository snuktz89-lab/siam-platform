"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Clock,
  MessageSquare,
  Send,
  Loader2,
  Pencil,
  Trash2,
  LogIn,
  Check,
  X,
} from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import { isAdminEmail } from "@/lib/admin";
import { revalidateForumCache } from "@/app/community/actions";
import {
  FORUM_CATEGORIES,
  createForumComment,
  deleteForumComment,
  deleteForumPost,
  formatThaiDateTime,
  getAuthorInitials,
  getForumCategoryLabel,
  updateForumPost,
  type ForumCategory,
  type ForumComment,
  type ForumPost,
} from "@/lib/forum";

interface CommunityThreadClientProps {
  initialPost: ForumPost;
  initialComments: ForumComment[];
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

export function CommunityThreadClient({
  initialPost,
  initialComments,
}: CommunityThreadClientProps) {
  const router = useRouter();
  const { user, openAuthModal, showToast } = useStore();
  const isAdmin = isAdminEmail(user?.email);

  const [post, setPost] = useState<ForumPost>(initialPost);
  const [comments, setComments] = useState<ForumComment[]>(initialComments);

  // Edit post state
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(initialPost.title);
  const [editCategory, setEditCategory] = useState<ForumCategory>(
    initialPost.category
  );
  const [editContent, setEditContent] = useState(initialPost.content);
  const [savingEdit, setSavingEdit] = useState(false);

  // Delete post confirm
  const [confirmDeletePost, setConfirmDeletePost] = useState(false);
  const [deletingPost, setDeletingPost] = useState(false);

  // Comment composer state
  const [commentText, setCommentText] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);
  const [commentError, setCommentError] = useState<string | null>(null);
  const [deletingCommentId, setDeletingCommentId] = useState<string | null>(
    null
  );

  const canManagePost = Boolean(user && (user.id === post.user_id || isAdmin));
  const wasEdited =
    new Date(post.updated_at).getTime() - new Date(post.created_at).getTime() >
    5000;

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTitle.trim() || !editContent.trim()) return;

    setSavingEdit(true);
    const { post: updated, error } = await updateForumPost({
      id: post.id,
      title: editTitle,
      content: editContent,
      category: editCategory,
    });
    setSavingEdit(false);

    if (error || !updated) {
      showToast(`แก้ไขกระทู้ไม่สำเร็จ: ${error ?? "เกิดข้อผิดพลาด"}`);
      return;
    }

    setPost({ ...updated, comment_count: comments.length });
    setEditing(false);
    showToast("บันทึกการแก้ไขกระทู้แล้ว");
    void revalidateForumCache(post.id);
  };

  const handleDeletePost = async () => {
    if (!confirmDeletePost) {
      setConfirmDeletePost(true);
      return;
    }
    setDeletingPost(true);
    const { error } = await deleteForumPost(post.id);
    setDeletingPost(false);

    if (error) {
      showToast(`ลบกระทู้ไม่สำเร็จ: ${error}`);
      setConfirmDeletePost(false);
      return;
    }

    showToast("ลบกระทู้เรียบร้อยแล้ว");
    await revalidateForumCache(post.id);
    router.push("/community");
    router.refresh();
  };

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    setCommentError(null);

    if (!user) {
      showToast("กรุณาเข้าสู่ระบบด้วย Google ก่อนส่งคอมเมนต์");
      openAuthModal();
      return;
    }

    const content = commentText.trim();
    if (!content) {
      setCommentError("กรุณาพิมพ์ข้อความแสดงความคิดเห็น");
      return;
    }

    // Optimistic UI: append immediately so the user gets 0ms response
    const tempId = `optimistic-${Date.now()}`;
    const optimisticComment: ForumComment = {
      id: tempId,
      post_id: post.id,
      user_id: user.id,
      author_name: user.displayName,
      author_avatar: user.avatarUrl ?? null,
      content,
      created_at: new Date().toISOString(),
    };
    setComments((prev) => [...prev, optimisticComment]);
    setCommentText("");
    setSubmittingComment(true);

    const { comment, error } = await createForumComment({
      postId: post.id,
      userId: user.id,
      authorName: user.displayName,
      authorAvatar: user.avatarUrl ?? null,
      content,
    });
    setSubmittingComment(false);

    if (error || !comment) {
      // Rollback optimistic insert on error
      setComments((prev) => prev.filter((c) => c.id !== tempId));
      setCommentText(content);
      setCommentError(`ส่งคอมเมนต์ไม่สำเร็จ: ${error ?? "เกิดข้อผิดพลาด"}`);
      return;
    }

    setComments((prev) => prev.map((c) => (c.id === tempId ? comment : c)));
    showToast("ส่งความคิดเห็นเรียบร้อยแล้ว");
    void revalidateForumCache(post.id);
  };

  const handleDeleteComment = async (commentId: string) => {
    const backup = comments;
    setComments((prev) => prev.filter((c) => c.id !== commentId));
    setDeletingCommentId(commentId);
    const { error } = await deleteForumComment(commentId);
    setDeletingCommentId(null);

    if (error) {
      setComments(backup);
      showToast(`ลบคอมเมนต์ไม่สำเร็จ: ${error}`);
      return;
    }

    showToast("ลบความคิดเห็นแล้ว");
    void revalidateForumCache(post.id);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 pb-14 pt-6 sm:px-6 lg:px-8">
      <Link
        href="/community"
        className="inline-flex items-center gap-1.5 text-xs text-[#A1A1AA] transition-colors hover:text-[#FAFAFA]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>กลับไปหน้าชุมชน</span>
      </Link>

      {/* MAIN POST CARD */}
      <article className="mt-4 rounded-[2px] border border-[#27272A] border-t-2 border-t-[#F97316] bg-[#121215] p-5 sm:p-7">
        {editing ? (
          <form onSubmit={handleSaveEdit} className="space-y-4">
            <div className="flex items-center justify-between border-b border-[#27272A] pb-3">
              <h1 className="text-sm font-bold uppercase tracking-wider text-[#F97316]">
                แก้ไขกระทู้
              </h1>
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="text-xs text-[#A1A1AA] hover:text-[#FAFAFA]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
              {FORUM_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setEditCategory(cat.id)}
                  className={`rounded-[2px] border px-2.5 py-1.5 text-xs font-semibold ${
                    editCategory === cat.id
                      ? "border-[#F97316] bg-[#F97316] text-[#09090B]"
                      : "border-[#27272A] bg-[#09090B] text-[#A1A1AA] hover:text-[#FAFAFA]"
                  }`}
                >
                  {cat.shortLabel}
                </button>
              ))}
            </div>

            <input
              type="text"
              required
              maxLength={160}
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              className="h-10 w-full rounded-[2px] border border-[#27272A] bg-[#09090B] px-3 text-sm font-semibold text-[#FAFAFA] focus:border-[#F97316] focus:outline-none"
            />

            <textarea
              rows={7}
              required
              maxLength={8000}
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              className="w-full resize-y rounded-[2px] border border-[#27272A] bg-[#09090B] px-3 py-2.5 text-sm leading-relaxed text-[#FAFAFA] focus:border-[#F97316] focus:outline-none"
            />

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="rounded-[2px] bg-[#27272A] px-4 py-2 text-xs font-semibold text-[#FAFAFA] hover:bg-[#3F3F46]"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                disabled={savingEdit}
                className="inline-flex items-center gap-1.5 rounded-[2px] bg-[#F97316] px-4 py-2 text-xs font-bold text-[#09090B] hover:bg-[#EA580C] disabled:opacity-50"
              >
                {savingEdit ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Check className="h-3.5 w-3.5" />
                )}
                <span>บันทึกการแก้ไข</span>
              </button>
            </div>
          </form>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center rounded-[2px] border px-2 py-0.5 text-[11px] font-bold ${getCategoryBadgeStyle(post.category)}`}
                >
                  {getForumCategoryLabel(post.category)}
                </span>
                <span className="inline-flex items-center gap-1 text-xs text-[#71717A]">
                  <Clock className="h-3.5 w-3.5" />
                  <span>{formatThaiDateTime(post.created_at)}</span>
                  {wasEdited && <span className="text-[#A1A1AA]">(แก้ไขแล้ว)</span>}
                </span>
              </div>

              {canManagePost && (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setEditTitle(post.title);
                      setEditCategory(post.category);
                      setEditContent(post.content);
                      setEditing(true);
                    }}
                    className="inline-flex items-center gap-1 rounded-[2px] bg-[#27272A] px-2.5 py-1.5 text-[11px] font-medium text-[#FAFAFA] hover:bg-[#3F3F46]"
                  >
                    <Pencil className="h-3 w-3 text-[#F97316]" />
                    <span>แก้ไข</span>
                  </button>
                  <button
                    type="button"
                    disabled={deletingPost}
                    onClick={() => void handleDeletePost()}
                    className={`inline-flex items-center gap-1 rounded-[2px] px-2.5 py-1.5 text-[11px] font-semibold transition-colors ${
                      confirmDeletePost
                        ? "bg-rose-600 text-white hover:bg-rose-500"
                        : "bg-[#27272A] text-[#A1A1AA] hover:text-rose-400"
                    }`}
                  >
                    {deletingPost ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : (
                      <Trash2 className="h-3 w-3" />
                    )}
                    <span>{confirmDeletePost ? "ยืนยันลบ?" : "ลบกระทู้"}</span>
                  </button>
                </div>
              )}
            </div>

            <h1 className="mt-3 text-xl font-bold leading-snug tracking-tight text-[#FAFAFA] sm:text-2xl">
              {post.title}
            </h1>

            {/* Author Meta */}
            <div className="mt-4 flex items-center gap-2.5 border-y border-[#27272A] py-3">
              {post.author_avatar ? (
                <img
                  src={post.author_avatar}
                  alt={post.author_name}
                  className="h-8 w-8 rounded-[2px] object-cover"
                />
              ) : (
                <span className="flex h-8 w-8 items-center justify-center rounded-[2px] bg-[#F97316] text-xs font-bold text-[#09090B]">
                  {getAuthorInitials(post.author_name)}
                </span>
              )}
              <div>
                <p className="text-xs font-semibold text-[#FAFAFA] sm:text-sm">
                  {post.author_name}
                </p>
                <p className="text-[11px] text-[#71717A]">ผู้ตั้งกระทู้</p>
              </div>
            </div>

            {/* Full Post Content */}
            <div className="mt-5 whitespace-pre-wrap break-words text-sm leading-relaxed text-[#E4E4E7]">
              {post.content}
            </div>
          </>
        )}
      </article>

      {/* COMMENTS SECTION */}
      <section className="mt-6 rounded-[2px] border border-[#27272A] bg-[#121215] p-5 sm:p-6">
        <div className="flex items-center justify-between border-b border-[#27272A] pb-3">
          <div className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-[#F97316]" />
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#FAFAFA]">
              ความคิดเห็น ({comments.length})
            </h2>
          </div>
        </div>

        {/* Comments List */}
        {comments.length > 0 ? (
          <div className="mt-3 divide-y divide-[#27272A]/80">
            {comments.map((c) => {
              const canDeleteComment = Boolean(
                user && (user.id === c.user_id || isAdmin)
              );
              return (
                <article key={c.id} className="py-4 first:pt-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      {c.author_avatar ? (
                        <img
                          src={c.author_avatar}
                          alt={c.author_name}
                          className="h-7 w-7 rounded-[2px] object-cover"
                        />
                      ) : (
                        <span className="flex h-7 w-7 items-center justify-center rounded-[2px] bg-[#27272A] text-[11px] font-bold text-[#F97316]">
                          {getAuthorInitials(c.author_name)}
                        </span>
                      )}
                      <div>
                        <p className="text-xs font-semibold text-[#FAFAFA]">
                          {c.author_name}
                        </p>
                        <p className="text-[11px] text-[#71717A]">
                          {formatThaiDateTime(c.created_at)}
                        </p>
                      </div>
                    </div>

                    {canDeleteComment && (
                      <button
                        type="button"
                        disabled={deletingCommentId === c.id}
                        onClick={() => void handleDeleteComment(c.id)}
                        title="ลบความคิดเห็น"
                        className="rounded-[2px] p-1.5 text-[#71717A] transition-colors hover:bg-[#27272A] hover:text-rose-400"
                      >
                        {deletingCommentId === c.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="h-3.5 w-3.5" />
                        )}
                      </button>
                    )}
                  </div>

                  <p className="mt-2.5 whitespace-pre-wrap break-words pl-9 text-xs leading-relaxed text-[#D4D4D8] sm:text-sm">
                    {c.content}
                  </p>
                </article>
              );
            })}
          </div>
        ) : (
          <p className="py-6 text-center text-xs text-[#71717A]">
            ยังไม่มีความคิดเห็น — ร่วมแสดงความคิดเห็นเป็นคนแรกด้านล่างได้เลย!
          </p>
        )}

        {/* Comment Composer */}
        <form
          onSubmit={handleSubmitComment}
          className="mt-5 border-t border-[#27272A] pt-4"
        >
          <div className="flex items-center justify-between">
            <label
              htmlFor="forum-comment-input"
              className="text-xs font-semibold text-[#FAFAFA]"
            >
              แสดงความคิดเห็น
            </label>
            {!user && (
              <button
                type="button"
                onClick={openAuthModal}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#F97316] hover:underline"
              >
                <LogIn className="h-3 w-3" />
                <span>เข้าสู่ระบบด้วย Google</span>
              </button>
            )}
          </div>

          {commentError && (
            <div className="mt-2 rounded-[2px] border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
              {commentError}
            </div>
          )}

          <textarea
            id="forum-comment-input"
            rows={3}
            maxLength={4000}
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            placeholder={
              user
                ? "พิมพ์ความคิดเห็นของคุณที่นี่..."
                : "กรุณาเข้าสู่ระบบด้วย Google เพื่อร่วมแสดงความคิดเห็น..."
            }
            className="mt-2 w-full resize-y rounded-[2px] border border-[#27272A] bg-[#09090B] px-3 py-2.5 text-sm text-[#FAFAFA] placeholder-[#52525B] focus:border-[#F97316] focus:outline-none"
          />

          <div className="mt-2.5 flex items-center justify-between gap-2">
            <span className="text-[11px] text-[#71717A]">
              {user
                ? `แสดงความคิดเห็นในชื่อ ${user.displayName}`
                : "กดส่งคอมเมนต์เพื่อเปิดหน้าต่างเข้าสู่ระบบ Google"}
            </span>
            <button
              type="submit"
              disabled={submittingComment}
              className="inline-flex items-center gap-1.5 rounded-[2px] bg-[#F97316] px-4 py-2 text-xs font-bold text-[#09090B] transition-colors hover:bg-[#EA580C] disabled:opacity-50"
            >
              {submittingComment ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Send className="h-3.5 w-3.5" />
              )}
              <span>{submittingComment ? "กำลังส่ง..." : "ส่งคอมเมนต์"}</span>
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
