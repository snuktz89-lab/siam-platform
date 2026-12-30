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
  return {
    title: `${game.title} (${game.thaiTitle}) — SIAM`,
    description: game.tagline,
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
