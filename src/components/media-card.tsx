"use client";

import { useState, useRef, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { Play, Star } from "lucide-react";
import { tmdb } from "@/lib/tmdb";
import { cn, formatYear } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

interface MediaCardProps {
  id: number;
  mediaType: "movie" | "tv";
  title: string;
  posterPath: string | null;
  backdropPath?: string | null;
  releaseDate?: string | null;
  voteAverage?: number;
  overview?: string;
  className?: string;
  priority?: boolean;
}

const trailerCache = new Map<string, string | null>();

export function MediaCard({
  id,
  mediaType,
  title,
  posterPath,
  releaseDate,
  voteAverage,
  overview,
  className,
  priority,
}: MediaCardProps) {
  const poster = tmdb.image.poster(posterPath, "w342");
  const href = `/${mediaType}/${id}`;
  const [trailerKey, setTrailerKey] = useState<string | null>(null);
  const [showTrailer, setShowTrailer] = useState(false);
  const hoverTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const trailerFetchedRef = useRef(false);

  const fetchTrailer = useCallback(async () => {
    if (trailerFetchedRef.current) return;
    trailerFetchedRef.current = true;
    const cacheKey = `${mediaType}-${id}`;
    if (trailerCache.has(cacheKey)) {
      setTrailerKey(trailerCache.get(cacheKey) ?? null);
      return;
    }
    try {
      const data = mediaType === "movie"
        ? await tmdb.movies.videos(id)
        : await tmdb.tv.details(id).then((show) => {
            const videos = (show as never as { videos?: { results: Array<{ key: string; site: string; type: string; official: boolean }> } }).videos;
            return { results: videos?.results ?? [] };
          });
      const trailer = data.results?.find(
        (v: { site: string; type: string; official?: boolean }) =>
          v.site === "YouTube" && (v.type === "Trailer" || v.type === "Teaser")
      );
      const key = trailer?.key ?? null;
      trailerCache.set(cacheKey, key);
      setTrailerKey(key);
    } catch {
      trailerCache.set(cacheKey, null);
    }
  }, [id, mediaType]);

  const handleMouseEnter = useCallback(() => {
    hoverTimerRef.current = setTimeout(() => {
      fetchTrailer().then(() => setShowTrailer(true));
    }, 800);
  }, [fetchTrailer]);

  const handleMouseLeave = useCallback(() => {
    if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    setShowTrailer(false);
  }, []);

  return (
    <Link
      href={href}
      className={cn(
        "group relative block w-[140px] shrink-0 sm:w-[180px] md:w-[200px] card-hover",
        className
      )}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <div className="relative aspect-[2/3] overflow-hidden rounded-2xl bg-muted">
        {poster ? (
          <Image
            src={poster}
            alt={title}
            fill
            sizes="(max-width: 640px) 45vw, (max-width: 768px) 25vw, 200px"
            className={cn(
              "object-cover transition-all duration-300 group-hover:scale-105",
              showTrailer && trailerKey ? "opacity-0" : "opacity-100"
            )}
            priority={priority}
          />
        ) : (
          <div className="flex h-full items-center justify-center text-muted-foreground text-sm p-4 text-center">
            {title}
          </div>
        )}

        {/* Trailer Preview */}
        {showTrailer && trailerKey && (
          <div className="absolute inset-0 z-10 animate-fade-in">
            <iframe
              src={`https://www.youtube.com/embed/${trailerKey}?autoplay=1&mute=1&controls=0&loop=1&playlist=${trailerKey}&modestbranding=1&rel=0`}
              title={`${title} trailer`}
              allow="autoplay; encrypted-media"
              className="absolute inset-0 w-full h-full pointer-events-none"
              frameBorder="0"
            />
            <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-black/80 to-transparent pointer-events-none" />
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

        {voteAverage !== undefined && voteAverage > 0 && (
          <div className="absolute top-2 right-2 flex items-center gap-1 rounded-lg bg-black/60 backdrop-blur-sm px-2 py-1 z-20">
            <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
            <span className="text-xs font-medium">{voteAverage.toFixed(1)}</span>
          </div>
        )}

        <div className="absolute bottom-0 left-0 right-0 p-3 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-2 group-hover:translate-y-0 z-20">
          <div className="flex items-center gap-2 mb-1">
            <Badge className="bg-primary/90 text-primary-foreground">
              {mediaType === "tv" ? "TV" : "Movie"}
            </Badge>
            {releaseDate && (
              <span className="text-xs text-white/70">{formatYear(releaseDate)}</span>
            )}
          </div>
          {overview && (
            <p className="text-xs text-white/60 line-clamp-2 mb-2">{overview}</p>
          )}
          <div className="flex items-center gap-1 text-xs font-medium text-white">
            <Play className="h-3 w-3 fill-primary text-primary" />
            <span>Play Now</span>
          </div>
        </div>
      </div>

      <div className="mt-2 px-0.5">
        <h3 className="text-sm font-medium leading-tight line-clamp-1 group-hover:text-primary transition-colors">
          {title}
        </h3>
        {releaseDate && (
          <p className="text-xs text-muted-foreground mt-0.5">{formatYear(releaseDate)}</p>
        )}
      </div>
    </Link>
  );
}

export function MediaCardSkeleton() {
  return (
    <div className="w-[140px] sm:w-[180px] md:w-[200px] shrink-0">
      <div className="aspect-[2/3] rounded-2xl skeleton" />
      <div className="mt-2 h-4 w-3/4 rounded skeleton" />
      <div className="mt-1 h-3 w-1/2 rounded skeleton" />
    </div>
  );
}
