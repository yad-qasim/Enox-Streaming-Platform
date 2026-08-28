"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { Play, ChevronDown, Check, Clock } from "lucide-react";
import { tmdb, type TMDBSeason } from "@/lib/tmdb";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { formatRuntime } from "@/lib/utils";
import { EpisodeBadge } from "@/components/episode-badge";

interface SeasonEpisodesProps {
  tvId: number;
  seasons: TMDBSeason[];
}

export function SeasonEpisodes({ tvId, seasons }: SeasonEpisodesProps) {
  const [selectedSeason, setSelectedSeason] = useState<number>(
    seasons[0]?.season_number ?? 1
  );
  const [episodes, setEpisodes] = useState<NonNullable<TMDBSeason["episodes"]>>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(true);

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
      <div className="flex items-center gap-3">
        <select
          value={selectedSeason}
          onChange={(e) => setSelectedSeason(Number(e.target.value))}
          className="rounded-xl border border-border bg-secondary px-4 py-2 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-ring"
        >
          {seasons.map((season) => (
            <option key={season.id} value={season.season_number}>
              {season.name} ({season.episode_count} episodes)
            </option>
          ))}
        </select>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setExpanded(!expanded)}
        >
          <ChevronDown className={`h-4 w-4 transition-transform ${expanded ? "rotate-180" : ""}`} />
          {expanded ? "Collapse" : "Expand"}
        </Button>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex gap-4 p-3 rounded-xl skeleton h-32" />
          ))}
        </div>
      ) : (
        <div className={`space-y-3 ${expanded ? "" : "hidden"}`}>
          {episodes.map((episode) => (
            <Link
              key={episode.id}
              href={`/watch/tv/${tvId}/${episode.season_number}/${episode.episode_number}`}
              className="flex gap-4 p-3 rounded-xl hover:bg-accent transition-colors group"
            >
              <div className="relative w-40 h-24 shrink-0 rounded-lg overflow-hidden bg-muted">
                {episode.still_path ? (
                  <Image
                    src={tmdb.image.still(episode.still_path, "w300")!}
                    alt={episode.name}
                    fill
                    sizes="160px"
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <Play className="h-6 w-6 text-muted-foreground" />
                  </div>
                )}
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <Play className="h-8 w-8 fill-white text-white" />
                </div>
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-bold text-primary">
                    E{episode.episode_number}
                  </span>
                  <h3 className="text-sm font-medium line-clamp-1">{episode.name}</h3>
                  <EpisodeBadge episode={episode} />
                </div>
                {episode.runtime && (
                  <div className="flex items-center gap-1 text-xs text-muted-foreground mb-1">
                    <Clock className="h-3 w-3" />
                    {formatRuntime(episode.runtime)}
                  </div>
                )}
                <p className="text-xs text-muted-foreground line-clamp-2">{episode.overview}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
