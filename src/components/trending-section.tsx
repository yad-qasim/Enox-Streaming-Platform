"use client";

import { useState, useEffect, useCallback } from "react";
import { Flame } from "lucide-react";
import { MediaCard } from "@/components/media-card";

interface TrendingItem {
  id: number;
  title?: string;
  name?: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date?: string;
  first_air_date?: string;
  vote_average: number;
  overview: string;
  media_type: string;
}

export function TrendingSection() {
  const [timeWindow, setTimeWindow] = useState<"day" | "week">("day");
  const [items, setItems] = useState<TrendingItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTrending = useCallback(async (tw: "day" | "week") => {
    setLoading(true);
    try {
      const res = await fetch(`/api/trending?time_window=${tw}`);
      const data = await res.json();
      setItems(data.results ?? []);
    } catch {
      setItems([]);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchTrending(timeWindow);
  }, [timeWindow, fetchTrending]);

  return (
    <section className="relative">
      <div className="flex items-center justify-between mb-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2">
          <Flame className="h-5 w-5 text-primary" />
          <h2 className="text-lg sm:text-xl font-bold tracking-tight">Trending Now</h2>
        </div>
        <div className="flex gap-1 rounded-lg bg-secondary p-0.5">
          <button
            onClick={() => setTimeWindow("day")}
            className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${
              timeWindow === "day"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Today
          </button>
          <button
            onClick={() => setTimeWindow("week")}
            className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${
              timeWindow === "week"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            This Week
          </button>
        </div>
      </div>
      <div className="flex gap-4 overflow-x-auto hide-scrollbar scroll-smooth px-4 sm:px-6 lg:px-8 pb-4">
        {loading
          ? [...Array(10)].map((_, i) => (
              <div key={i} className="w-[140px] sm:w-[180px] md:w-[200px] shrink-0">
                <div className="aspect-[2/3] rounded-2xl skeleton" />
                <div className="mt-2 h-4 w-3/4 rounded skeleton" />
              </div>
            ))
          : items.slice(0, 20).map((item, i) => (
              <MediaCard
                key={`${item.id}-${item.media_type}`}
                id={item.id}
                mediaType={item.media_type === "tv" ? "tv" : "movie"}
                title={item.title || item.name || "Unknown"}
                posterPath={item.poster_path}
                releaseDate={item.release_date || item.first_air_date}
                voteAverage={item.vote_average}
                overview={item.overview}
                priority={i < 5}
              />
            ))}
      </div>
    </section>
  );
}
