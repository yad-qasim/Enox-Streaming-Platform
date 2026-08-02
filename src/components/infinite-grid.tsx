"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { MediaCard } from "@/components/media-card";

interface MediaItem {
  id: number;
  title: string;
  poster_path: string | null;
  release_date?: string | null;
  first_air_date?: string | null;
  vote_average: number;
  overview?: string;
}

type MediaType = "movie" | "tv";

interface InfiniteGridProps {
  mediaType: MediaType;
  title: string;
  initialItems: MediaItem[];
  initialPage: number;
}

export function InfiniteGrid({ mediaType, title, initialItems, initialPage }: InfiniteGridProps) {
  const [items, setItems] = useState<MediaItem[]>(initialItems);
  const [page, setPage] = useState(initialPage);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const sentinelRef = useRef<HTMLDivElement>(null);

  const loadMore = useCallback(async () => {
    if (loading || !hasMore) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/browse?type=${mediaType}&page=${page}`);
      if (!res.ok) throw new Error("Failed to load");
      const data = await res.json();
      if (data.results?.length) {
        setItems((prev) => [...prev, ...data.results]);
        setPage((p) => p + 1);
      }
      if (!data.results?.length || data.page >= data.totalPages) {
        setHasMore(false);
      }
    } catch {
      setHasMore(false);
    } finally {
      setLoading(false);
    }
  }, [loading, hasMore, page, mediaType]);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          loadMore();
        }
      },
      { rootMargin: "300px" }
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [loadMore]);

  return (
    <section className="px-4 sm:px-6 lg:px-8">
      <h2 className="text-lg sm:text-xl font-bold tracking-tight mb-4">{title}</h2>
      <div className="flex flex-wrap gap-4 justify-center">
        {items.map((item, i) => (
          <MediaCard
            key={`${item.id}-${i}`}
            id={item.id}
            mediaType={mediaType}
            title={item.title}
            posterPath={item.poster_path}
            releaseDate={item.release_date || item.first_air_date || null}
            voteAverage={item.vote_average}
            overview={item.overview}
          />
        ))}
        {loading &&
          Array.from({ length: 12 }).map((_, i) => (
            <div key={`skeleton-${i}`} className="w-[140px] sm:w-[180px] md:w-[200px] shrink-0">
              <div className="aspect-[2/3] rounded-2xl skeleton" />
              <div className="mt-2 h-4 w-3/4 rounded skeleton" />
              <div className="mt-1 h-3 w-1/2 rounded skeleton" />
            </div>
          ))}
      </div>
      <div ref={sentinelRef} className="h-10" />
      {!hasMore && !loading && (
        <p className="text-center text-sm text-muted-foreground py-6">
          You&apos;ve reached the end
        </p>
      )}
    </section>
  );
}
