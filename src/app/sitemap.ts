import type { MetadataRoute } from "next";
import { getMergedApprovedGames } from "@/lib/supabase";
import { fetchNewsArticles } from "@/lib/news";

const SITE_URL = "https://www.siamgamehub.com";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified: now,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${SITE_URL}/community`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.85,
    },
    {
      url: `${SITE_URL}/news`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/submit`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/terms`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.5,
    },
  ];

  try {
    const [games, articles] = await Promise.all([
      getMergedApprovedGames(),
      fetchNewsArticles(50),
    ]);
    const gameRoutes: MetadataRoute.Sitemap = games.map((game) => ({
      url: `${SITE_URL}/games/${game.slug}`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    }));
    const newsRoutes: MetadataRoute.Sitemap = articles.map((article) => ({
      url: `${SITE_URL}/news/${article.slug}`,
      lastModified: new Date(article.published_at),
      changeFrequency: "weekly",
      priority: 0.8,
    }));
    return [...staticRoutes, ...gameRoutes, ...newsRoutes];
  } catch {
    return staticRoutes;
  }
}
