"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { tmdbImage, type TMDBSeason, type TMDBEpisode } from "@/lib/tmdb";
import { classifyEpisode } from "@/lib/episode-classify";

interface EpisodeHeatmapProps {
  tvId: number;
  seasons: TMDBSeason[];
}

function getRatingColor(voteAverage: number, voteCount: number): string {
  if (voteCount === 0 || voteAverage === 0) return "bg-muted/40 border-border";
  if (voteAverage >= 8.5) return "bg-emerald-500 border-emerald-300 text-white shadow-sm shadow-emerald-500/50";
  if (voteAverage >= 7.5) return "bg-green-500 border-green-300 text-white shadow-sm shadow-green-500/50";
  if (voteAverage >= 6.5) return "bg-lime-500 border-lime-300 text-black shadow-sm shadow-lime-500/50";
  if (voteAverage >= 5.5) return "bg-yellow-400 border-yellow-300 text-black shadow-sm shadow-yellow-400/50";
  if (voteAverage >= 4.5) return "bg-orange-500 border-orange-300 text-white shadow-sm shadow-orange-500/50";
  return "bg-red-600 border-red-400 text-white shadow-sm shadow-red-600/50";
}

function getRatingLabel(voteAverage: number, voteCount: number): string {
  if (voteCount === 0 || voteAverage === 0) return "No rating";
  if (voteAverage >= 8.5) return "Excellent";
  if (voteAverage >= 7.5) return "Great";
  if (voteAverage >= 6.5) return "Good";
  if (voteAverage >= 5.5) return "Average";
  if (voteAverage >= 4.5) return "Below average";
  return "Poor";
}

export function EpisodeHeatmap({ tvId, seasons }: EpisodeHeatmapProps) {
  const [allSeasons, setAllSeasons] = useState<{ season: TMDBSeason; episodes: TMDBEpisode[] }[]>([]);
  const [loading, setLoading] = useState(true);
  const [hoveredEp, setHoveredEp] = useState<TMDBEpisode | null>(null);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const validSeasons = seasons.filter((s) => s.season_number > 0);
      const results = await Promise.all(
        validSeasons.map(async (season) => {
          try {
            const data = await fetch(`/api/tv/${tvId}/season/${season.season_number}`).then((r) => r.json());
            return { season, episodes: (data.episodes ?? []) as TMDBEpisode[] };
          } catch {
            return { season, episodes: [] as TMDBEpisode[] };
          }
        })
      );
      setAllSeasons(results);
      setLoading(false);
    })();
  }, [tvId, seasons]);

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-6 w-32 rounded skeleton" />
        {[...Array(3)].map((_, i) => (
          <div key={i} className="space-y-2">
            <div className="h-4 w-24 rounded skeleton" />
            <div className="flex gap-1.5 flex-wrap">
              {[...Array(20)].map((_, j) => (
                <div key={j} className="w-8 h-8 rounded-md skeleton" />
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (allSeasons.length === 0) return null;

  return (
    <div className="space-y-5">
      {/* Legend */}
      <div className="flex items-center gap-3 flex-wrap text-xs text-muted-foreground">
        <span className="font-medium text-foreground">Rating:</span>
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-4 rounded border bg-emerald-500 border-emerald-300" />
          <span>8.5+</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-4 rounded border bg-green-500 border-green-300" />
          <span>7.5+</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-4 rounded border bg-lime-500 border-lime-300" />
          <span>6.5+</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-4 rounded border bg-yellow-400 border-yellow-300" />
          <span>5.5+</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-4 rounded border bg-orange-500 border-orange-300" />
          <span>4.5+</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-4 rounded border bg-red-600 border-red-400" />
          <span>&lt;4.5</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-4 rounded border bg-muted/40 border-border" />
          <span>No rating</span>
        </div>
      </div>

      {/* Seasons grid */}
      {allSeasons.map(({ season, episodes }) => (
        <div key={season.id} className="space-y-2">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold">{season.name}</h3>
            <span className="text-xs text-muted-foreground">({episodes.length} episodes)</span>
          </div>
          <div className="flex gap-1.5 flex-wrap">
            {episodes.map((ep) => {
              const colorClass = getRatingColor(ep.vote_average, ep.vote_count);
              const classification = classifyEpisode(ep);
              const hasFillerBadge = classification.type !== "essential";
              const still = tmdbImage.still(ep.still_path, "w92");

              return (
                <Link
                  key={ep.id}
                  href={`/watch/tv/${tvId}/${ep.season_number}/${ep.episode_number}`}
                  className="group relative"
                  onMouseEnter={() => setHoveredEp(ep)}
                  onMouseLeave={() => setHoveredEp(null)}
                >
                  <div
                    className={`w-10 h-10 sm:w-11 sm:h-11 rounded-md border flex flex-col items-center justify-center transition-all hover:scale-125 hover:z-10 hover:ring-2 hover:ring-white/50 ${colorClass}`}
                    title={`S${ep.season_number}E${ep.episode_number} — ${ep.name} (${ep.vote_average > 0 ? ep.vote_average.toFixed(1) : "N/A"})`}
                  >
                    <span className="text-[7px] sm:text-[8px] font-medium opacity-70 leading-none">E{ep.episode_number}</span>
                    <span className="text-[9px] sm:text-[10px] font-bold leading-none">
                      {ep.vote_count > 0 && ep.vote_average > 0 ? ep.vote_average.toFixed(1) : "–"}
                    </span>
                  </div>
                  {hasFillerBadge && (
                    <div className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-amber-400 border border-amber-300" title={classification.label} />
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      ))}

      {/* Hover tooltip */}
      {hoveredEp && (
        <div className="fixed bottom-4 left-4 z-50 max-w-xs rounded-xl border border-border bg-popover/95 backdrop-blur-md shadow-2xl p-3 pointer-events-none">
          <div className="flex items-start gap-3">
            {hoveredEp.still_path && (
              <div className="shrink-0 w-16 h-10 rounded overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={tmdbImage.still(hoveredEp.still_path, "w92") || ""} alt={hoveredEp.name} className="w-full h-full object-cover" />
              </div>
            )}
            <div className="min-w-0 space-y-0.5">
              <p className="text-xs font-bold text-primary">
                S{hoveredEp.season_number}E{hoveredEp.episode_number}
              </p>
              <p className="text-sm font-medium line-clamp-1">{hoveredEp.name}</p>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                {hoveredEp.vote_count > 0 ? (
                  <span>⭐ {hoveredEp.vote_average.toFixed(1)}/10 — {getRatingLabel(hoveredEp.vote_average, hoveredEp.vote_count)}</span>
                ) : (
                  <span>No rating yet</span>
                )}
              </div>
              {hoveredEp.air_date && (
                <p className="text-[10px] text-muted-foreground/60">Aired: {hoveredEp.air_date}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
