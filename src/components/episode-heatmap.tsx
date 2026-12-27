"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { Play, Star } from "lucide-react";
import { tmdbImage } from "@/lib/tmdb-image";
import type { TMDBSeason, TMDBEpisode } from "@/lib/tmdb";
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
  const [pinnedEp, setPinnedEp] = useState<TMDBEpisode | null>(null);
  const [tooltipPos, setTooltipPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  const activeEp = pinnedEp || hoveredEp;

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
                <div
                  key={ep.id}
                  className="group relative flex flex-col items-center cursor-pointer"
                  onMouseEnter={(e) => {
                    setHoveredEp(ep);
                    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
                    setTooltipPos({ x: rect.left + rect.width / 2, y: rect.top });
                  }}
                  onMouseLeave={() => setHoveredEp(null)}
                  onClick={(e) => {
                    e.stopPropagation();
                    setPinnedEp(pinnedEp?.id === ep.id ? null : ep);
                    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
                    setTooltipPos({ x: rect.left + rect.width / 2, y: rect.top });
                  }}
                >
                  <span className="text-[10px] font-semibold text-muted-foreground mb-0.5">{ep.episode_number}</span>
                  <div
                    className={`w-9 h-9 sm:w-10 sm:h-10 rounded-md border flex items-center justify-center text-[9px] sm:text-[10px] font-bold transition-all group-hover:scale-125 group-hover:z-10 group-hover:ring-2 group-hover:ring-white/50 ${colorClass}`}
                    title={`S${ep.season_number}E${ep.episode_number} — ${ep.name} (${ep.vote_average > 0 ? ep.vote_average.toFixed(1) : "N/A"})`}
                  >
                    {ep.vote_count > 0 && ep.vote_average > 0 ? ep.vote_average.toFixed(1) : "–"}
                  </div>
                  {hasFillerBadge && (
                    <div className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-amber-400 border border-amber-300" title={classification.label} />
                  )}
                  {pinnedEp?.id === ep.id && (
                    <div className="absolute inset-0 rounded-md ring-2 ring-white z-20" />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ))}

      {/* Click-outside overlay to close pinned card */}
      {pinnedEp && (
        <div className="fixed inset-0 z-40" onClick={() => setPinnedEp(null)} />
      )}

      {/* Hover/click card */}
      {activeEp && (() => {
        const cardW = 256;
        const cardH = 320; // estimated height
        const boxSize = 40; // box width
        const gap = 12; // gap between box and card
        const vw = typeof window !== "undefined" ? window.innerWidth : 1280;
        const vh = typeof window !== "undefined" ? window.innerHeight : 800;
        const boxX = tooltipPos.x;
        const boxY = tooltipPos.y;

        // Vertical: prefer above box, flip below if not enough space
        const spaceAbove = boxY;
        const showBelow = spaceAbove < cardH + gap + 16;
        let top;
        if (showBelow) {
          top = Math.min(boxY + boxSize + gap, vh - cardH - 8);
        } else {
          top = Math.max(boxY - cardH - 4, 8);
        }

        // Horizontal: offset to the right of the box so the box stays visible
        // If not enough space on right, try left, otherwise center
        let left;
        const rightSpace = vw - (boxX + boxSize / 2 + gap);
        const leftSpace = boxX - boxSize / 2 - gap;
        if (rightSpace >= cardW) {
          // Place to the right
          left = boxX + boxSize / 2 + gap;
        } else if (leftSpace >= cardW) {
          // Place to the left
          left = boxX - boxSize / 2 - gap - cardW;
        } else {
          // Not enough side space, center on box but shifted down so box is visible
          left = boxX - cardW / 2;
          left = Math.min(Math.max(left, 8), vw - cardW - 8);
          // Push below the box instead of overlapping
          top = Math.min(boxY + boxSize + gap, vh - cardH - 8);
        }

        return (
        <div
          className={`fixed z-50 w-64 rounded-2xl border border-border bg-popover/95 backdrop-blur-md shadow-2xl overflow-hidden transition-opacity duration-150 ${pinnedEp ? "pointer-events-auto" : "pointer-events-none"}`}
          style={{ left: `${left}px`, top: `${top}px` }}
        >
          {activeEp.still_path && (
            <div className="relative aspect-video w-full overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={tmdbImage.still(activeEp.still_path, "w300") || ""} alt={activeEp.name} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-popover via-popover/20 to-transparent" />
            </div>
          )}
          <div className="p-3 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-primary">
                S{activeEp.season_number}E{activeEp.episode_number}
              </span>
              {activeEp.vote_count > 0 && (
                <span className="flex items-center gap-1 text-xs font-bold">
                  <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                  {activeEp.vote_average.toFixed(1)}
                </span>
              )}
            </div>
            <p className="text-sm font-medium line-clamp-2">{activeEp.name}</p>
            {activeEp.overview && (
              <p className="text-xs text-muted-foreground line-clamp-3">{activeEp.overview}</p>
            )}
            <div className="flex items-center justify-between gap-2 pt-1">
              {activeEp.air_date && (
                <span className="text-[10px] text-muted-foreground/60">Aired: {activeEp.air_date}</span>
              )}
              <Link
                href={`/watch/tv/${tvId}/${activeEp.season_number}/${activeEp.episode_number}`}
                className="ml-auto inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground hover:bg-primary/90 transition-colors"
              >
                <Play className="h-3 w-3 fill-current" />
                Watch
              </Link>
            </div>
          </div>
        </div>
        );
      })()}
    </div>
  );
}
