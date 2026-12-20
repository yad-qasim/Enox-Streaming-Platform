import { Suspense } from "react";
import { SearchPage } from "@/components/search-page";
import { AdLeaderboard, AdRectangle } from "@/components/ads";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Search — Enox",
  description: "Search and filter movies and TV shows on Enox.",
};

export default function SearchRoute() {
  return (
    <div>
      <AdLeaderboard />
      <Suspense fallback={<div className="px-4 py-6"><div className="h-12 w-full max-w-2xl skeleton rounded-xl mb-4" /><div className="h-8 w-32 skeleton rounded-xl" /></div>}>
        <SearchPage />
      </Suspense>
      <AdRectangle />
    </div>
  );
}
