"use server";

import { revalidatePath, revalidateTag } from "next/cache";

export async function revalidateForumCache(postId?: string) {
  revalidateTag("forum-posts");
  revalidatePath("/community");
  if (postId) {
    revalidateTag(`forum-post-${postId}`);
    revalidatePath(`/community/${postId}`);
  }
}
