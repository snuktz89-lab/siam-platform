import React, { Suspense } from "react";
import { HomeClient } from "@/components/HomeClient";

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="aspect-video w-full animate-pulse rounded-[2px] bg-[#141416]" />
        </div>
      }
    >
      <HomeClient />
    </Suspense>
  );
}
