"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { Search as SearchIcon, X, Film, Tv, User, Star } from "lucide-react";
import { Input } from "@/components/ui/input";
import { tmdbImage } from "@/lib/tmdb-image";
import { formatYear, cn } from "@/lib/utils";

const RECENT_SEARCHES_KEY = "enox:recent-searches";
const MAX_RECENT = 8;

export function SearchBar() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Array<{
    id: number;
    mediaType: string;
    title: string;
    posterPath: string | null;
    date: string | null;
    rating: number;
  }>>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    const stored = localStorage.getItem(RECENT_SEARCHES_KEY);
    if (stored) {
      try {
        setRecentSearches(JSON.parse(stored));
      } catch {
        // ignore
      }
    }
  }, []);

  const saveRecentSearch = useCallback((q: string) => {
    setRecentSearches((prev) => {
      const filtered = prev.filter((s) => s.toLowerCase() !== q.toLowerCase());
      const updated = [q, ...filtered].slice(0, MAX_RECENT);
      localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const performSearch = useCallback(async (q: string) => {
    if (!q.trim()) {
      setResults([]);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
      const data = await res.json();
      const filtered = (data.results ?? [])
        .filter((item: { media_type: string }) => item.media_type === "movie" || item.media_type === "tv" || item.media_type === "person")
        .slice(0, 10)
        .map((item: Record<string, unknown> & { id: number; media_type: string; poster_path: string | null; backdrop_path: string | null; vote_average?: number }) => {
          if (item.media_type === "person") {
            return {
              id: item.id,
              mediaType: "person",
              title: item.name as string,
              posterPath: item.profile_path as string | null,
              date: null,
              rating: 0,
            };
          }
          const isTV = item.media_type === "tv";
          return {
            id: item.id,
            mediaType: item.media_type,
            title: (isTV ? item.name : item.title) as string,
            posterPath: item.poster_path ?? item.backdrop_path,
            date: (isTV ? item.first_air_date : item.release_date) as string | null,
            rating: item.vote_average ?? 0,
          };
        });
      setResults(filtered);
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setQuery(value);
    setActiveIndex(-1);

    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (value.trim()) {
      debounceRef.current = setTimeout(() => performSearch(value), 300);
    } else {
      setResults([]);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => Math.min(prev + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => Math.max(prev - 1, -1));
    } else if (e.key === "Enter" && activeIndex >= 0 && results[activeIndex]) {
      e.preventDefault();
      const result = results[activeIndex];
      if (result.mediaType !== "person") {
        saveRecentSearch(query);
        window.location.href = `/${result.mediaType}/${result.id}`;
      }
    } else if (e.key === "Escape") {
      setIsOpen(false);
    }
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleResultClick = (mediaType: string, id: number) => {
    if (mediaType !== "person") {
      saveRecentSearch(query);
    }
  };

  return (
    <div ref={containerRef} className="relative w-full max-w-2xl">
      <div className="relative">
        <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
        <Input
          type="text"
          placeholder="Search movies, TV shows, actors..."
          value={query}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={() => setIsOpen(true)}
          className="pl-10 pr-10 glass border-white/5"
          aria-label="Search"
        />
        {query && (
          <button
            onClick={() => {
              setQuery("");
              setResults([]);
              setIsOpen(false);
            }}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            aria-label="Clear search"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {isOpen && (query || recentSearches.length > 0) && (
        <div className="absolute top-full mt-2 w-full rounded-2xl border border-border glass-strong shadow-2xl overflow-hidden z-50 max-h-[70vh] overflow-y-auto">
          {!query && recentSearches.length > 0 && (
            <div className="p-2">
              <p className="px-3 py-1.5 text-xs font-medium text-muted-foreground">Recent Searches</p>
              {recentSearches.map((term) => (
                <button
                  key={term}
                  onClick={() => {
                    setQuery(term);
                    performSearch(term);
                    setIsOpen(true);
                  }}
                  className="flex items-center gap-2 w-full px-3 py-2 rounded-lg text-sm hover:bg-accent transition-colors text-left"
                >
                  <SearchIcon className="h-3 w-3 text-muted-foreground" />
                  {term}
                </button>
              ))}
            </div>
          )}

          {loading && (
            <div className="p-4 text-center text-sm text-muted-foreground">Searching...</div>
          )}

          {!loading && query && results.length === 0 && (
            <div className="p-4 text-center text-sm text-muted-foreground">No results found</div>
          )}

          {!loading && results.length > 0 && (
            <div className="p-2">
              {results.map((result, index) => {
                const href =
                  result.mediaType === "person"
                    ? `/person/${result.id}`
                    : `/${result.mediaType}/${result.id}`;
                const poster = result.mediaType === "person"
                  ? tmdbImage.profile(result.posterPath, "w45")
                  : tmdbImage.poster(result.posterPath, "w92");

                return (
                  <Link
                    key={`${result.mediaType}-${result.id}`}
                    href={href}
                    onClick={() => handleResultClick(result.mediaType, result.id)}
                    className={cn(
                      "flex items-center gap-3 w-full px-3 py-2 rounded-lg hover:bg-accent transition-colors",
                      activeIndex === index && "bg-accent"
                    )}
                  >
                    <div className="relative h-14 w-10 shrink-0 overflow-hidden rounded bg-muted">
                      {poster ? (
                        <Image src={poster} alt={result.title} fill sizes="40px" className="object-cover" />
                      ) : (
                        <div className="flex h-full items-center justify-center">
                          {result.mediaType === "person" ? (
                            <User className="h-4 w-4 text-muted-foreground" />
                          ) : (
                            <Film className="h-4 w-4 text-muted-foreground" />
                          )}
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{result.title}</p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        {result.mediaType === "movie" && <Film className="h-3 w-3" />}
                        {result.mediaType === "tv" && <Tv className="h-3 w-3" />}
                        {result.mediaType === "person" && <User className="h-3 w-3" />}
                        <span className="capitalize">{result.mediaType === "tv" ? "TV Show" : result.mediaType}</span>
                        {result.date && <span>• {formatYear(result.date)}</span>}
                        {result.rating > 0 && (
                          <span className="flex items-center gap-0.5">
                            • <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" /> {result.rating.toFixed(1)}
                          </span>
                        )}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
