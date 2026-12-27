"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Play, X } from "lucide-react";
import { getLocalContinueWatching, type ContinueWatchingItem } from "@/lib/local-storage";
import { tmdbImage } from "@/lib/tmdb-image";

export function ContinueWatchingSection() {
  const [items, setItems] = useState<ContinueWatchingItem[]>([]);

  useEffect(() => {
    setItems(getLocalContinueWatching());
    const handleStorage = () => setItems(getLocalContinueWatching());
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  if (items.length === 0) return null;

  return (
    <section className="relative">
      <div className="flex items-center justify-between mb-4 px-4 sm:px-6 lg:px-8">
        <h2 className="text-lg sm:text-xl font-bold tracking-tight">Continue Watching</h2>
      </div>
      <div className="flex gap-4 overflow-x-auto hide-scrollbar scroll-smooth px-4 sm:px-6 lg:px-8 pb-4">
        {items.map((item) => {
          const href = item.season && item.episode
            ? `/watch/tv/${item.tmdbId}/${item.season}/${item.episode}`
            : `/watch/${item.mediaType}/${item.tmdbId}`;
          const poster = item.backdropPath
            ? tmdbImage.backdrop(item.backdropPath, "w300")
            : item.posterPath
              ? tmdbImage.poster(item.posterPath, "w342")
              : null;
          return (
            <Link
              key={`${item.tmdbId}-${item.season}-${item.episode}`}
              href={href}
              className="w-[200px] sm:w-[240px] shrink-0 group"
            >
              <div className="relative aspect-video rounded-xl overflow-hidden border border-border group-hover:border-primary/40 transition-all">
                {poster ? (
                  <Image
                    src={poster}
                    alt={item.title}
                    fill
                    sizes="240px"
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center bg-muted">
                    <Play className="h-8 w-8 text-muted-foreground" />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="bg-primary/90 rounded-full p-3">
                    <Play className="h-6 w-6 text-white fill-white ml-0.5" />
                  </div>
                </div>
                <div className="absolute bottom-2 left-2 right-2">
                  <p className="text-xs font-bold text-white line-clamp-1">{item.title}</p>
                  {item.season && item.episode && (
                    <p className="text-[10px] text-white/70">S{item.season} E{item.episode}</p>
                  )}
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
