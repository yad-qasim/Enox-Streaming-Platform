"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { Play, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { tmdbImage } from "@/lib/tmdb-image";
import type { TMDBSeason, TMDBEpisode } from "@/lib/tmdb";
import { EpisodeBadge } from "@/components/episode-badge";
import { cn } from "@/lib/utils";

interface WatchEpisodeNavigatorProps {
  tvId: number;
  seasons: TMDBSeason[];
  currentSeason: number;
  currentEpisode: number;
}

export function WatchEpisodeNavigator({
  tvId,
  seasons,
  currentSeason,
  currentEpisode,
}: WatchEpisodeNavigatorProps) {
  const [selectedSeason, setSelectedSeason] = useState(currentSeason);
  const [episodes, setEpisodes] = useState<TMDBEpisode[]>([]);
  const [loading, setLoading] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: "left" | "right") => {
    if (!scrollRef.current) return;
    const amount = scrollRef.current.clientWidth * 0.8;
    scrollRef.current.scrollBy({
      left: direction === "left" ? -amount : amount,
      behavior: "smooth",
    });
  };

  useEffect(() => {
    setLoading(true);
    fetch(`/api/tv/${tvId}/season/${selectedSeason}`)
      .then((res) => res.json())
      .then((data) => {
        setEpisodes(data.episodes ?? []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [tvId, selectedSeason]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h3 className="text-base font-bold">Episodes</h3>
          <div className="relative">
            <select
              value={selectedSeason}
              onChange={(e) => setSelectedSeason(Number(e.target.value))}
              className="appearance-none rounded-lg border border-border bg-secondary pl-3 pr-8 py-1.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-ring cursor-pointer"
            >
              {seasons
                .filter((s) => s.season_number > 0)
                .map((season) => (
                  <option key={season.id} value={season.season_number}>
                    {season.name}
                  </option>
                ))}
            </select>
            <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
          </div>
        </div>
        <span className="text-xs text-muted-foreground">
          {episodes.length} episodes
        </span>
      </div>

      {loading ? (
        <div className="flex gap-4 overflow-x-auto hide-scrollbar pb-2">
          {[...Array(8)].map((_, i) => (
            <div
              key={i}
              className="w-[220px] sm:w-[280px] md:w-[320px] shrink-0 aspect-video rounded-xl skeleton"
            />
          ))}
        </div>
      ) : (
        <div className="relative group/nav">
          <button
            onClick={() => scroll("left")}
            className="absolute left-0 top-1/2 -translate-y-1/2 z-20 bg-black/70 hover:bg-black/90 backdrop-blur-sm rounded-full p-2 transition-colors"
            aria-label="Scroll left"
          >
            <ChevronLeft className="h-5 w-5 text-white" />
          </button>
          <button
            onClick={() => scroll("right")}
            className="absolute right-0 top-1/2 -translate-y-1/2 z-20 bg-black/70 hover:bg-black/90 backdrop-blur-sm rounded-full p-2 transition-colors"
            aria-label="Scroll right"
          >
            <ChevronRight className="h-5 w-5 text-white" />
          </button>
        <div ref={scrollRef} className="flex gap-4 overflow-x-auto hide-scrollbar scroll-smooth pb-2">
          {episodes.map((ep) => {
            const isCurrent = ep.episode_number === currentEpisode && ep.season_number === selectedSeason;
            const still = tmdbImage.still(ep.still_path, "w300");
            return (
              <Link
                key={ep.id}
                href={`/watch/tv/${tvId}/${ep.season_number}/${ep.episode_number}`}
                className={cn(
                  "w-[220px] sm:w-[280px] md:w-[320px] shrink-0 group",
                )}
              >
                <div
                  className={cn(
                    "relative aspect-video rounded-xl overflow-hidden border transition-all",
                    isCurrent
                      ? "border-primary ring-2 ring-primary/30"
                      : "border-border group-hover:border-primary/40"
                  )}
                >
                  {still ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={still}
                      alt={ep.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center bg-muted">
                      <span className="text-3xl font-bold text-muted-foreground">
                        E{ep.episode_number}
                      </span>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                  <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between">
                    <span className="text-sm font-bold text-white">
                      E{ep.episode_number}
                    </span>
                    <EpisodeBadge episode={ep} />
                  </div>
                  {isCurrent && (
                    <div className="absolute top-2 right-2 bg-primary text-primary-foreground text-xs font-bold px-2 py-0.5 rounded-full">
                      Playing
                    </div>
                  )}
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="bg-primary/90 rounded-full p-3">
                      <Play className="h-6 w-6 text-white fill-white ml-0.5" />
                    </div>
                  </div>
                </div>
                <p className="text-sm font-medium line-clamp-1 mt-2 group-hover:text-primary transition-colors">
                  {ep.name}
                </p>
              </Link>
            );
          })}
        </div>
        </div>
      )}
    </div>
  );
}
