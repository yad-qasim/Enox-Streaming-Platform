"use client";

import Image from "next/image";
import Link from "next/link";
import { Play, Info, Star, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { tmdb, type TMDBMovie, type TMDBTV } from "@/lib/tmdb";
import { formatRuntime, formatYear, truncate } from "@/lib/utils";

interface HeroProps {
  item: TMDBMovie & TMDBTV & { media_type?: string };
}

export function Hero({ item }: HeroProps) {
  const isTV = item.media_type === "tv" || ("name" in item && !("title" in item));
  const title = isTV ? item.name : item.title;
  const backdrop = tmdb.image.backdrop(item.backdrop_path, "original");
  const date = isTV ? item.first_air_date : item.release_date;
  const runtime = isTV ? item.episode_run_time?.[0] : item.runtime;
  const genres = item.genres?.map((g) => g.name).join(", ");
  const href = isTV ? `/tv/${item.id}` : `/movie/${item.id}`;
  const watchHref = `/watch/${isTV ? "tv" : "movie"}/${item.id}`;

  return (
    <section className="relative h-[85vh] min-h-[600px] w-full overflow-hidden">
      {backdrop && (
        <Image
          src={backdrop}
          alt={title}
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
      )}

      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-r from-background/90 via-background/40 to-transparent" />

      <div className="absolute bottom-0 left-0 right-0 px-4 sm:px-6 lg:px-8 pb-16 sm:pb-24">
        <div className="max-w-2xl space-y-4 animate-slide-up">
          <div className="flex items-center gap-2">
            <Badge className="bg-primary text-primary-foreground">
              <Star className="h-3 w-3 fill-current mr-1" />
              Featured
            </Badge>
            {isTV && <Badge className="bg-secondary text-secondary-foreground">TV Series</Badge>}
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-gradient">
            {title}
          </h1>

          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
            {item.vote_average > 0 && (
              <span className="flex items-center gap-1">
                <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                {item.vote_average.toFixed(1)}
              </span>
            )}
            {date && <span>{formatYear(date)}</span>}
            {runtime ? (
              <span className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                {formatRuntime(runtime)}
              </span>
            ) : null}
            {genres && <span className="line-clamp-1">{genres}</span>}
          </div>

          <p className="text-base text-foreground/80 line-clamp-3 max-w-xl">
            {truncate(item.overview ?? "", 250)}
          </p>

          <div className="flex items-center gap-3 pt-2">
            <Link href={watchHref}>
              <Button size="lg" className="glow-red">
                <Play className="h-5 w-5 fill-current" />
                Play
              </Button>
            </Link>
            <Link href={href}>
              <Button variant="glass" size="lg">
                <Info className="h-5 w-5" />
                More Info
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
