import type { Metadata } from "next";
import React from "react";
import { notFound } from "next/navigation";
import { fetchForumThread } from "@/lib/forum";
import { CommunityThreadClient } from "@/components/CommunityThreadClient";

export const revalidate = 30;
export const preferredRegion = "sin1";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params;
  const { post } = await fetchForumThread(id, true);
  if (!post) {
    return { title: "ไม่พบกระทู้ — ชุมชน SIAM" };
  }
  const snippet =
    post.content.length > 150
      ? `${post.content.slice(0, 147)}...`
      : post.content;

  return {
    title: `${post.title} — ชุมชน SIAM`,
    description: snippet,
    alternates: {
      canonical: `/community/${post.id}`,
    },
  };
}

export default async function CommunityThreadPage({ params }: PageProps) {
  const { id } = await params;
  const { post, comments } = await fetchForumThread(id, true);

  if (!post) {
    notFound();
  }

  return (
    <CommunityThreadClient initialPost={post} initialComments={comments} />
  );
}
