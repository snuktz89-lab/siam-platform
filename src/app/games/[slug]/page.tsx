import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MOCK_GAMES, getGameBySlug } from "@/data/mockGames";
import { GameDetailClient } from "@/components/GameDetailClient";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return MOCK_GAMES.map((game) => ({ slug: game.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const game = getGameBySlug(slug);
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
  const game = getGameBySlug(slug);

  if (!game) {
    notFound();
  }

  const relatedGames = MOCK_GAMES.filter((g) => g.id !== game.id).slice(0, 3);

  return <GameDetailClient game={game} relatedGames={relatedGames} />;
}
