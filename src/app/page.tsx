import React, { Suspense } from "react";
import { HomeClient } from "@/components/HomeClient";
import { getMergedApprovedGames } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const games = await getMergedApprovedGames();

  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="aspect-video w-full animate-pulse rounded-[2px] bg-[#121215]" />
        </div>
      }
    >
      <HomeClient games={games} />
    </Suspense>
  );
}
