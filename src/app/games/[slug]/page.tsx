import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getMergedApprovedGames } from "@/lib/supabase";
import { GameDetailClient } from "@/components/GameDetailClient";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const games = await getMergedApprovedGames();
  const game = games.find((g) => g.slug === slug);
  if (!game) {
    return { title: "ไม่พบเกม — SIAM" };
  }
  const pageTitle = `${game.title} (${game.thaiTitle}) — SIAM`;
  const ogImage = game.coverImage || "/images/og-siam.png";
  const canonicalPath = `/games/${game.slug}`;

  return {
    title: pageTitle,
    description: game.tagline,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      title: pageTitle,
      description: game.tagline,
      url: `https://www.siamgamehub.com${canonicalPath}`,
      type: "website",
      siteName: "SIAM (สยาม)",
      locale: "th_TH",
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: `${game.title} — SIAM`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: pageTitle,
      description: game.tagline,
      images: [ogImage],
    },
  };
}

export default async function GameDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const games = await getMergedApprovedGames();
  const game = games.find((g) => g.slug === slug);

  if (!game) {
    notFound();
  }

  const relatedGames = games.filter((g) => g.id !== game.id).slice(0, 3);

  return <GameDetailClient game={game} relatedGames={relatedGames} />;
}
