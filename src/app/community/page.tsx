import type { Metadata } from "next";
import React from "react";
import { FORUM_PAGE_SIZE, fetchForumPostsPage } from "@/lib/forum";
import { CommunityListClient } from "@/components/CommunityListClient";

export const revalidate = 30;
export const preferredRegion = "sin1";

export const metadata: Metadata = {
  title: "ชุมชน (Webboard) — SIAM",
  description:
    "เว็บบอร์ดชุมชนผู้เล่นและนักพัฒนาเกมอินดี้ไทยบน SIAM พูดคุยทั่วไป อวดผลงาน Devlog แจ้งบั๊ก เสนอแนะ และหาทีมพัฒนาเกม",
  alternates: {
    canonical: "/community",
  },
};

export default async function CommunityPage() {
  const { posts, hasMore } = await fetchForumPostsPage({
    offset: 0,
    limit: FORUM_PAGE_SIZE,
    useCache: true,
  });
  return (
    <CommunityListClient initialPosts={posts} initialHasMore={hasMore} />
  );
}
