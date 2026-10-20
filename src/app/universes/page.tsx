"use client";

import { useState, useMemo } from "react";
import { universes, Universe, UniverseMedia, SubUniverse } from "@/lib/universes";
import { tmdb } from "@/lib/tmdb";
import { formatYear } from "@/lib/utils";
import { Film, Tv, Clock, Calendar, ChevronDown, ChevronRight, Layers, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import Link from "next/link";

type FilterType = "all" | "movies" | "series";
type SortType = "order" | "year";

export default function UniversesPage() {
  const [filter, setFilter] = useState<FilterType>("all");
  const [sort, setSort] = useState<SortType>("order");
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedUniverses, setExpandedUniverses] = useState<Set<string>>(new Set());
  const [expandedSubUniverses, setExpandedSubUniverses] = useState<Set<string>>(new Set());

  const toggleUniverse = (id: string) => {
    setExpandedUniverses((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const toggleSubUniverse = (id: string) => {
    setExpandedSubUniverses((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const filteredUniverses = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();
    if (!query) return universes;

    return universes.filter((universe) => {
      // Check if universe name or description matches
      const nameMatch = universe.name.toLowerCase().includes(query);
      const descMatch = universe.description?.toLowerCase().includes(query);

      // Check if any media title matches
      const mediaMatch = universe.media.some((item) =>
        item.title.toLowerCase().includes(query)
      );

      // Check sub-universes
      const subUniverseMatch = universe.subUniverses?.some((sub) =>
        sub.name.toLowerCase().includes(query) ||
        sub.description?.toLowerCase().includes(query) ||
        sub.media.some((item) => item.title.toLowerCase().includes(query))
      );

      return nameMatch || descMatch || mediaMatch || subUniverseMatch;
    });
  }, [searchQuery]);

  const filterMedia = (media: UniverseMedia[]) => {
    return media.filter((item) => {
      if (filter === "all") return true;
      if (filter === "movies") return item.mediaType === "movie";
      if (filter === "series") return item.mediaType === "tv";
      return true;
    });
  };

  const sortMedia = (media: UniverseMedia[]) => {
    const filtered = filterMedia(media);
    return [...filtered].sort((a, b) => {
      if (sort === "order") {
        const orderA = a.order ?? 999;
        const orderB = b.order ?? 999;
        return orderA - orderB;
      } else {
        const yearA = a.releaseDate ? new Date(a.releaseDate).getFullYear() : 0;
        const yearB = b.releaseDate ? new Date(b.releaseDate).getFullYear() : 0;
        return yearA - yearB;
      }
    });
  };

  const formatRuntime = (runtime?: number) => {
    if (!runtime) return null;
    const hours = Math.floor(runtime / 60);
    const minutes = runtime % 60;
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  const formatEpisodeInfo = (episodeCount?: number, episodeRuntime?: number[]) => {
    if (!episodeCount) return null;
    const avgRuntime = episodeRuntime && episodeRuntime.length > 0
      ? Math.round(episodeRuntime.reduce((a, b) => a + b, 0) / episodeRuntime.length)
      : null;
    const runtimeStr = avgRuntime ? formatRuntime(avgRuntime) : null;
    return `${episodeCount} eps${runtimeStr ? ` • ${runtimeStr}` : ""}`;
  };

  const renderMediaItem = (item: UniverseMedia) => {
    const poster = tmdb.image.poster(item.posterPath, "w342");
    const href = `/${item.mediaType}/${item.id}`;

    return (
      <Link
        key={item.id}
        href={href}
        className="group relative flex items-center gap-3 p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-all border border-white/5 hover:border-white/10"
      >
        <div className="relative w-12 h-16 shrink-0 rounded overflow-hidden bg-muted">
          {poster ? (
            <img
              src={poster}
              alt={item.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-xs text-muted-foreground">
              {item.mediaType === "movie" ? <Film className="h-4 w-4" /> : <Tv className="h-4 w-4" />}
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-medium truncate group-hover:text-primary transition-colors">
            {item.title}
          </h4>
          <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
            {item.mediaType === "movie" ? (
              <>
                <Film className="h-3 w-3" />
                {formatRuntime(item.runtime) && (
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {formatRuntime(item.runtime)}
                  </span>
                )}
              </>
            ) : (
              <>
                <Tv className="h-3 w-3" />
                {formatEpisodeInfo(item.episodeCount, item.episodeRuntime) && (
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {formatEpisodeInfo(item.episodeCount, item.episodeRuntime)}
                  </span>
                )}
              </>
            )}
            {item.releaseDate && (
              <span className="flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                {formatYear(item.releaseDate)}
              </span>
            )}
          </div>
        </div>

        <Badge className="shrink-0 text-xs border border-white/20 bg-white/5">
          {item.mediaType === "movie" ? "Movie" : "TV"}
        </Badge>
      </Link>
    );
  };

  const renderSubUniverse = (subUniverse: SubUniverse, level: number = 1) => {
    const isExpanded = expandedSubUniverses.has(subUniverse.id);
    const sortedMedia = sortMedia(subUniverse.media);
    const hasSubUniverses = subUniverse.subUniverses && subUniverse.subUniverses.length > 0;

    return (
      <div
        key={subUniverse.id}
        className={cn(
          "rounded-lg border border-white/10 bg-black/20 overflow-hidden",
          level === 1 && "ml-4 mt-3"
        )}
      >
        <button
          onClick={() => toggleSubUniverse(subUniverse.id)}
          className="w-full flex items-center gap-2 p-3 hover:bg-white/5 transition-colors text-left"
        >
          {hasSubUniverses || sortedMedia.length > 0 ? (
            isExpanded ? (
              <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />
            ) : (
              <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
            )
          ) : (
            <div className="w-4 h-4 shrink-0" />
          )}
          <Layers className="h-4 w-4 shrink-0 text-primary" />
          <span className="font-medium">{subUniverse.name}</span>
          {subUniverse.description && (
            <span className="text-sm text-muted-foreground truncate ml-2">
              - {subUniverse.description}
            </span>
          )}
          <Badge className="ml-auto text-xs border border-white/20 bg-white/5">
            {sortedMedia.length} items
          </Badge>
        </button>

        {isExpanded && (
          <div className="p-3 pt-0 space-y-2">
            {sortedMedia.length > 0 && (
              <div className="space-y-1 mt-3">
                {sortedMedia.map((item) => renderMediaItem(item))}
              </div>
            )}
            {hasSubUniverses && (
              <div className="mt-3 space-y-2">
                {subUniverse.subUniverses!.map((su) => renderSubUniverse(su, level + 1))}
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  const renderUniverse = (universe: Universe) => {
    const isExpanded = expandedUniverses.has(universe.id);
    const sortedMedia = sortMedia(universe.media);
    const hasSubUniverses = universe.subUniverses && universe.subUniverses.length > 0;

    return (
      <div
        key={universe.id}
        className="rounded-xl border border-white/10 bg-gradient-to-br from-white/5 to-white/0 overflow-hidden"
      >
        <button
          onClick={() => toggleUniverse(universe.id)}
          className="w-full flex items-center gap-3 p-4 hover:bg-white/5 transition-colors text-left"
        >
          {hasSubUniverses || sortedMedia.length > 0 ? (
            isExpanded ? (
              <ChevronDown className="h-5 w-5 shrink-0 text-muted-foreground" />
            ) : (
              <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground" />
            )
          ) : (
            <div className="w-5 h-5 shrink-0" />
          )}
          <div className="flex-1">
            <h3 className="text-lg font-bold">{universe.name}</h3>
            {universe.description && (
              <p className="text-sm text-muted-foreground mt-1">{universe.description}</p>
            )}
          </div>
          <Badge className="text-sm border border-white/20 bg-white/5">
           {sortedMedia.length} items
          </Badge>
        </button>

        {isExpanded && (
          <div className="p-4 pt-0 space-y-3">
            {sortedMedia.length > 0 && (
              <div className="space-y-1 mt-4">
                {sortedMedia.map((item) => renderMediaItem(item))}
              </div>
            )}
            {hasSubUniverses && (
              <div className="mt-4 space-y-3">
                {universe.subUniverses!.map((subUniverse) => renderSubUniverse(subUniverse))}
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Movie & TV Universes</h1>
          <p className="text-muted-foreground">
            Explore interconnected film and television franchises with their sequels, prequels, and spin-offs
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 mb-8">
          <div className="flex items-center gap-2 flex-1 min-w-[200px]">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search universes, movies, TV shows..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-lg bg-white/5 border border-white/10 focus:outline-none focus:ring-2 focus:ring-primary/50 text-sm"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-sm font-medium">Filter:</span>
            <Button
              variant={filter === "all" ? "default" : "outline"}
              size="sm"
              onClick={() => setFilter("all")}
            >
              All
            </Button>
            <Button
              variant={filter === "movies" ? "default" : "outline"}
              size="sm"
              onClick={() => setFilter("movies")}
            >
              <Film className="h-4 w-4 mr-2" />
              Movies
            </Button>
            <Button
              variant={filter === "series" ? "default" : "outline"}
              size="sm"
              onClick={() => setFilter("series")}
            >
              <Tv className="h-4 w-4 mr-2" />
              TV Series
            </Button>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-sm font-medium">Sort by:</span>
            <Button
              variant={sort === "order" ? "default" : "outline"}
              size="sm"
              onClick={() => setSort("order")}
            >
              Order
            </Button>
            <Button
              variant={sort === "year" ? "default" : "outline"}
              size="sm"
              onClick={() => setSort("year")}
            >
              Release Year
            </Button>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setExpandedUniverses(new Set(filteredUniverses.map((u) => u.id)));
              setExpandedSubUniverses(new Set(
                filteredUniverses.flatMap((u) => u.subUniverses?.map((su) => su.id) || [])
              ));
            }}
            className="ml-auto"
          >
            Expand All
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setExpandedUniverses(new Set());
              setExpandedSubUniverses(new Set());
            }}
          >
            Collapse All
          </Button>
        </div>

        <div className="space-y-4">
          {filteredUniverses.length > 0 ? (
            filteredUniverses.map((universe) => renderUniverse(universe))
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <p className="text-lg">No universes found matching "{searchQuery}"</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
