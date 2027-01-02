import type { Metadata } from "next";
import React from "react";
import { fetchNewsArticles } from "@/lib/news";
import { NewsListClient } from "@/components/NewsListClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "ข่าวสารและอัปเดตเกม (News) — SIAM",
  description:
    "สรุปสกู๊ปข่าวเกมประจำวัน ข่าวด่วน ข่าวเกมอินดี้ และอัปเดตวงการเกมไทยบนพอร์ทัล SIAM (www.siamgamehub.com)",
  alternates: {
    canonical: "/news",
  },
};

export default async function NewsPage() {
  const articles = await fetchNewsArticles(60);
  return <NewsListClient initialArticles={articles} />;
}
