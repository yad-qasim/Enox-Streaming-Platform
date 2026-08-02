"use client";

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

  return (
    <Link
      href={href}
      className={cn(
        "group relative block w-[140px] shrink-0 sm:w-[180px] md:w-[200px] card-hover",
        className
      )}
    >
      <div className="relative aspect-[2/3] overflow-hidden rounded-2xl bg-muted">
        {poster ? (
          <Image
            src={poster}
            alt={title}
            fill
            sizes="(max-width: 640px) 45vw, (max-width: 768px) 25vw, 200px"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
            priority={priority}
          />
        ) : (
          <div className="flex h-full items-center justify-center text-muted-foreground text-sm p-4 text-center">
            {title}
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

        {voteAverage !== undefined && voteAverage > 0 && (
          <div className="absolute top-2 right-2 flex items-center gap-1 rounded-lg bg-black/60 backdrop-blur-sm px-2 py-1">
            <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
            <span className="text-xs font-medium">{voteAverage.toFixed(1)}</span>
          </div>
        )}

        <div className="absolute bottom-0 left-0 right-0 p-3 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-2 group-hover:translate-y-0">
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
