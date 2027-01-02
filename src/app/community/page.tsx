import type { Metadata } from "next";
import React from "react";
import { fetchForumPosts } from "@/lib/forum";
import { CommunityListClient } from "@/components/CommunityListClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "ชุมชน (Webboard) — SIAM",
  description:
    "เว็บบอร์ดชุมชนผู้เล่นและนักพัฒนาเกมอินดี้ไทยบน SIAM พูดคุยทั่วไป อวดผลงาน Devlog แจ้งบั๊ก เสนอแนะ และหาทีมพัฒนาเกม",
  alternates: {
    canonical: "/community",
  },
};

export default async function CommunityPage() {
  const posts = await fetchForumPosts();
  return <CommunityListClient initialPosts={posts} />;
}
