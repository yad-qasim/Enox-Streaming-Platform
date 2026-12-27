"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { Play, Info, Star, Clock, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { tmdbImage } from "@/lib/tmdb-image";
import type { TMDBMovie, TMDBTV } from "@/lib/tmdb";
import { formatRuntime, formatYear, truncate } from "@/lib/utils";

type HeroItem = TMDBMovie & TMDBTV & { media_type?: string };

interface HeroSliderProps {
  items: HeroItem[];
}

export function Hero({ items }: HeroSliderProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const next = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % items.length);
  }, [items.length]);

  const prev = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + items.length) % items.length);
  }, [items.length]);

  useEffect(() => {
    if (isPaused || items.length <= 1) return;
    const timer = setInterval(next, 7000);
    return () => clearInterval(timer);
  }, [isPaused, next, items.length]);

  if (items.length === 0) return null;

  const item = items[currentIndex];
  const isTV = item.media_type === "tv" || ("name" in item && !("title" in item));
  const title = isTV ? item.name : item.title;
  const backdrop = tmdbImage.backdrop(item.backdrop_path, "original");
  const date = isTV ? item.first_air_date : item.release_date;
  const runtime = isTV ? item.episode_run_time?.[0] : item.runtime;
  const genres = item.genres?.map((g) => g.name).join(", ");
  const href = isTV ? `/tv/${item.id}` : `/movie/${item.id}`;
  const watchHref = `/watch/${isTV ? "tv" : "movie"}/${item.id}`;

  return (
    <section
      className="group relative h-[85vh] min-h-[600px] w-full overflow-hidden"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {items.map((slideItem, i) => {
        const slideIsTV = slideItem.media_type === "tv" || ("name" in slideItem && !("title" in slideItem));
        const slideBackdrop = tmdbImage.backdrop(slideItem.backdrop_path, "original");
        const slideTitle = slideIsTV ? slideItem.name : slideItem.title;
        return (
          <div
            key={slideItem.id}
            className={`absolute inset-0 transition-opacity duration-1000 ${
              i === currentIndex ? "opacity-100" : "opacity-0 pointer-events-none"
            }`}
          >
            {slideBackdrop && (
              <Image
                src={slideBackdrop}
                alt={slideTitle}
                fill
                priority={i === 0}
                sizes="100vw"
                className="object-cover"
              />
            )}
          </div>
        );
      })}

      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-r from-background/90 via-background/40 to-transparent" />

      <div className="absolute bottom-0 left-0 right-0 px-4 sm:px-6 lg:px-8 pb-16 sm:pb-24">
        <div key={currentIndex} className="max-w-2xl space-y-4 animate-slide-up">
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

      {items.length > 1 && (
        <>
          <button
            onClick={prev}
            className="absolute left-2 top-1/2 -translate-y-1/2 z-20 p-2 rounded-full bg-black/30 hover:bg-black/50 backdrop-blur-sm transition-all opacity-0 group-hover:opacity-100"
            aria-label="Previous slide"
          >
            <ChevronLeft className="h-6 w-6 text-white" />
          </button>
          <button
            onClick={next}
            className="absolute right-2 top-1/2 -translate-y-1/2 z-20 p-2 rounded-full bg-black/30 hover:bg-black/50 backdrop-blur-sm transition-all opacity-0 group-hover:opacity-100"
            aria-label="Next slide"
          >
            <ChevronRight className="h-6 w-6 text-white" />
          </button>

          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 z-20">
            {items.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentIndex(i)}
                className={`h-1.5 rounded-full transition-all ${
                  i === currentIndex ? "w-8 bg-primary" : "w-1.5 bg-white/40 hover:bg-white/60"
                }`}
                aria-label={`Go to slide ${i + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
