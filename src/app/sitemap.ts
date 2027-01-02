import type { MetadataRoute } from "next";
import { getMergedApprovedGames } from "@/lib/supabase";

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
    const games = await getMergedApprovedGames();
    const gameRoutes: MetadataRoute.Sitemap = games.map((game) => ({
      url: `${SITE_URL}/games/${game.slug}`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    }));
    return [...staticRoutes, ...gameRoutes];
  } catch {
    return staticRoutes;
  }
}
