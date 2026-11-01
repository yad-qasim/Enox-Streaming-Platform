"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Film, Tv, Star, ArrowLeft, Clock, Layers } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ResolvedUniverse, UniverseMediaItem } from "@/lib/universes";

type Filter = "all" | "movie" | "tv";
type Sort = "release" | "rating" | "az";

export function UniverseDetail({ universe }: { universe: ResolvedUniverse }) {
  const [filter, setFilter] = useState<Filter>("all");
  const [sort, setSort] = useState<Sort>("release");

  const hero = universe.backdropPath
    ? `https://image.tmdb.org/t/p/original${universe.backdropPath}`
    : null;

  const items = useMemo(() => {
    const filtered = universe.media.filter((m) => filter === "all" || m.mediaType === filter);
    const sorted = [...filtered];
    if (sort === "release") {
      sorted.sort((a, b) => {
        const da = a.releaseDate ? new Date(a.releaseDate).getTime() : Infinity;
        const db = b.releaseDate ? new Date(b.releaseDate).getTime() : Infinity;
        return da - db;
      });
    } else if (sort === "rating") {
      sorted.sort((a, b) => (b.voteAverage ?? 0) - (a.voteAverage ?? 0));
    } else {
      sorted.sort((a, b) => a.title.localeCompare(b.title));
    }
    return sorted;
  }, [universe.media, filter, sort]);

  return (
    <div className="min-h-screen -mt-4">
      {/* Hero banner */}
      <div className="relative w-full h-[42vh] min-h-[300px] overflow-hidden">
        {hero ? (
          <img
            src={hero}
            alt={universe.name}
            className="absolute inset-0 w-full h-full object-cover"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-primary/30 to-background" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-black/30" />
        <div className="absolute inset-0 bg-gradient-to-r from-background/80 via-transparent to-transparent" />

        <div className="absolute inset-x-0 bottom-0 p-6 md:p-10 container mx-auto">
          <Link
            href="/universes"
            className="inline-flex items-center gap-1.5 text-xs text-white/70 hover:text-white mb-4 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> All Universes
          </Link>
          <h1 className="text-3xl md:text-5xl font-bold text-white drop-shadow-lg">
            {universe.name}
          </h1>
          <p className="mt-2 max-w-2xl text-sm md:text-base text-white/70 line-clamp-2">
            {universe.description}
          </p>
          <div className="mt-3 flex items-center gap-3 text-xs text-white/60">
            <span className="inline-flex items-center gap-1">
              <Layers className="h-3.5 w-3.5" />
              {universe.media.length} titles
            </span>
            <span className="inline-flex items-center gap-1">
              <Film className="h-3.5 w-3.5" />
              {universe.media.filter((m) => m.mediaType === "movie").length} movies
            </span>
            <span className="inline-flex items-center gap-1">
              <Tv className="h-3.5 w-3.5" />
              {universe.media.filter((m) => m.mediaType === "tv").length} series
            </span>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="container mx-auto px-4 md:px-6 mt-6 flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-1 rounded-full bg-white/5 border border-white/10 p-1">
          {(["all", "movie", "tv"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                "px-4 py-1.5 rounded-full text-xs font-medium transition-colors",
                filter === f
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {f === "all" ? "All" : f === "movie" ? "Movies" : "Series"}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1 rounded-full bg-white/5 border border-white/10 p-1 ml-auto">
          {([
            ["release", "Release Order"],
            ["rating", "Top Rated"],
            ["az", "A–Z"],
          ] as const).map(([s, label]) => (
            <button
              key={s}
              onClick={() => setSort(s)}
              className={cn(
                "px-3 py-1.5 rounded-full text-xs font-medium transition-colors",
                sort === s
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Poster grid */}
      <div className="container mx-auto px-4 md:px-6 py-8">
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7 gap-3 md:gap-4">
          {items.map((item) => (
            <MediaCard key={`${item.mediaType}-${item.id}`} item={item} />
          ))}
        </div>
      </div>
    </div>
  );
}

function MediaCard({ item }: { item: UniverseMediaItem }) {
  const poster = item.posterPath
    ? `https://image.tmdb.org/t/p/w342${item.posterPath}`
    : null;
  const year = item.releaseDate ? new Date(item.releaseDate).getFullYear() : null;

  return (
    <Link
      href={`/${item.mediaType}/${item.id}`}
      className="group relative aspect-[2/3] rounded-lg overflow-hidden bg-white/5 border border-white/10 hover:border-white/30 transition-all duration-300 hover:scale-[1.04] hover:z-10 hover:shadow-xl hover:shadow-black/60"
    >
      {poster ? (
        <img
          src={poster}
          alt={item.title}
          loading="lazy"
          className="absolute inset-0 w-full h-full object-cover"
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center">
          {item.mediaType === "movie" ? (
            <Film className="h-8 w-8 text-muted-foreground/50" />
          ) : (
            <Tv className="h-8 w-8 text-muted-foreground/50" />
          )}
        </div>
      )}

      {/* Rating badge */}
      {item.voteAverage > 0 && (
        <div className="absolute top-1.5 right-1.5 flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-black/70 text-[10px] font-semibold text-yellow-400">
          <Star className="h-2.5 w-2.5 fill-yellow-400" />
          {item.voteAverage.toFixed(1)}
        </div>
      )}

      {/* Type badge */}
      <div className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-md bg-black/70 text-white/80">
        {item.mediaType === "movie" ? (
          <Film className="h-2.5 w-2.5" />
        ) : (
          <Tv className="h-2.5 w-2.5" />
        )}
      </div>

      {/* Bottom info overlay - visible on hover */}
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 via-black/60 to-transparent p-2.5 translate-y-2 opacity-0 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
        <h4 className="text-[11px] font-semibold text-white leading-tight line-clamp-2">
          {item.title}
        </h4>
        <div className="mt-1 flex items-center gap-2 text-[10px] text-white/60">
          {year && <span>{year}</span>}
          {item.runtime ? (
            <span className="inline-flex items-center gap-0.5">
              <Clock className="h-2.5 w-2.5" />
              {Math.floor(item.runtime / 60)}h {item.runtime % 60}m
            </span>
          ) : null}
          {item.seasonCount ? (
            <span>
              {item.seasonCount} season{item.seasonCount !== 1 ? "s" : ""}
            </span>
          ) : null}
        </div>
      </div>

      {/* Always-visible minimal title for touch devices */}
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-2 group-hover:opacity-0 transition-opacity">
        <p className="text-[10px] font-medium text-white/90 truncate">
          {item.title}
        </p>
      </div>
    </Link>
  );
}
