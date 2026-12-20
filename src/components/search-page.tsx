"use client";

import { Fragment, useState, useEffect, useCallback, useRef } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Search, SlidersHorizontal, X, Film, Tv, Star, ChevronDown } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MediaCard } from "@/components/media-card";
import { cn } from "@/lib/utils";
import { AdRectangle } from "@/components/ads";

interface MediaItem {
  id: number;
  mediaType: "movie" | "tv";
  title: string;
  poster_path: string | null;
  release_date?: string | null;
  first_air_date?: string | null;
  vote_average: number;
  overview?: string;
}

interface Genre {
  id: number;
  name: string;
}

const SORT_OPTIONS = [
  { value: "popularity.desc", label: "Most Popular" },
  { value: "popularity.asc", label: "Least Popular" },
  { value: "vote_average.desc", label: "Highest Rated" },
  { value: "vote_average.asc", label: "Lowest Rated" },
  { value: "primary_release_date.desc", label: "Newest" },
  { value: "primary_release_date.asc", label: "Oldest" },
  { value: "revenue.desc", label: "Highest Revenue" },
  { value: "title.asc", label: "A-Z" },
];

const TYPE_OPTIONS = [
  { value: "all", label: "All", icon: null },
  { value: "movie", label: "Movies", icon: Film },
  { value: "tv", label: "TV Shows", icon: Tv },
];

const RATING_OPTIONS = [
  { value: 0, label: "Any Rating" },
  { value: 7, label: "7+ Stars" },
  { value: 8, label: "8+ Stars" },
  { value: 9, label: "9+ Stars" },
];

const CURRENT_YEAR = new Date().getFullYear();

export function SearchPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [query, setQuery] = useState(searchParams.get("q") || "");
  const [type, setType] = useState(searchParams.get("type") || "all");
  const [selectedGenres, setSelectedGenres] = useState<number[]>([]);
  const [sortBy, setSortBy] = useState("popularity.desc");
  const [minRating, setMinRating] = useState(0);
  const [fromYear, setFromYear] = useState<number | undefined>(undefined);
  const [toYear, setToYear] = useState<number | undefined>(undefined);
  const [showFilters, setShowFilters] = useState(false);
  const [results, setResults] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [hasSearched, setHasSearched] = useState(false);
  const [movieGenres, setMovieGenres] = useState<Genre[]>([]);
  const [tvGenres, setTvGenres] = useState<Genre[]>([]);
  const [loadingMore, setLoadingMore] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    fetch("/api/genres")
      .then((r) => r.json())
      .then((data) => {
        setMovieGenres(data.movies || []);
        setTvGenres(data.tv || []);
      })
      .catch(() => {});
  }, []);

  const availableGenres = type === "movie" ? movieGenres : type === "tv" ? tvGenres : [...movieGenres, ...tvGenres].filter((g, i, arr) => arr.findIndex((x) => x.id === g.id) === i);

  const activeFilterCount =
    selectedGenres.length +
    (minRating > 0 ? 1 : 0) +
    (fromYear ? 1 : 0) +
    (toYear ? 1 : 0) +
    (sortBy !== "popularity.desc" ? 1 : 0);

  const performSearch = useCallback(async (pageNum: number, append: boolean) => {
    if (pageNum === 1) setLoading(true);
    else setLoadingMore(true);

    try {
      const params = new URLSearchParams();
      if (query) params.set("q", query);
      params.set("type", type);
      params.set("page", String(pageNum));
      if (selectedGenres.length) params.set("genres", selectedGenres.join(","));
      if (sortBy) params.set("sortBy", sortBy);
      if (minRating > 0) params.set("minRating", String(minRating));
      if (fromYear) params.set("fromYear", String(fromYear));
      if (toYear) params.set("toYear", String(toYear));

      const res = await fetch(`/api/discover?${params.toString()}`);
      const data = await res.json();

      if (append) {
        setResults((prev) => {
          const existingIds = new Set(prev.map((r) => `${r.mediaType}-${r.id}`));
          const newItems = (data.results || []).filter((r: MediaItem) => !existingIds.has(`${r.mediaType}-${r.id}`));
          return [...prev, ...newItems];
        });
      } else {
        setResults(data.results || []);
      }
      setTotalPages(data.totalPages || 1);
      setHasSearched(true);
    } catch {
      if (!append) setResults([]);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [query, type, selectedGenres, sortBy, minRating, fromYear, toYear]);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setPage(1);
      performSearch(1, false);
    }, 400);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [query, type, selectedGenres, sortBy, minRating, fromYear, toYear, performSearch]);

  const toggleGenre = (id: number) => {
    setSelectedGenres((prev) => (prev.includes(id) ? prev.filter((g) => g !== id) : [...prev, id]));
    setPage(1);
  };

  const clearFilters = () => {
    setSelectedGenres([]);
    setSortBy("popularity.desc");
    setMinRating(0);
    setFromYear(undefined);
    setToYear(undefined);
    setPage(1);
  };

  const loadMore = () => {
    const next = page + 1;
    setPage(next);
    performSearch(next, true);
  };

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-6 pb-12">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-black tracking-tight mb-1">Search</h1>
          <p className="text-muted-foreground text-sm">Find movies and TV shows with advanced filters</p>
        </div>

        {/* Search bar */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground pointer-events-none" />
          <Input
            type="text"
            placeholder="Search by title..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-11 pr-10 h-12 text-base glass border-white/5"
          />
          {query && (
            <button
              onClick={() => setQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Type selector */}
        <div className="flex items-center gap-2 mb-4">
          {TYPE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => { setType(opt.value); setSelectedGenres([]); setPage(1); }}
              className={cn(
                "flex items-center gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl text-xs sm:text-sm font-medium transition-all border",
                type === opt.value
                  ? "bg-primary/15 border-primary/40 text-primary"
                  : "bg-white/5 border-white/5 text-muted-foreground hover:bg-white/10 hover:text-foreground"
              )}
            >
              {opt.icon && <opt.icon className="h-4 w-4" />}
              {opt.label}
            </button>
          ))}

          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowFilters(!showFilters)}
            className={cn("ml-auto gap-2", showFilters && "text-primary")}
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
            {activeFilterCount > 0 && (
              <Badge className="ml-1 h-5 px-1.5 text-xs bg-white/10 text-foreground">
                {activeFilterCount}
              </Badge>
            )}
          </Button>
        </div>

        {/* Advanced filters panel */}
        {showFilters && (
          <div className="rounded-2xl border border-border glass p-3 sm:p-5 mb-6 space-y-4 sm:space-y-5 animate-slide-up">
            {/* Genres */}
            <div>
              <p className="text-xs sm:text-sm font-semibold mb-2 sm:mb-3">Genres</p>
              <div className="flex flex-wrap gap-1.5 sm:gap-2">
                {availableGenres.map((genre) => (
                  <button
                    key={genre.id}
                    onClick={() => toggleGenre(genre.id)}
                    className={cn(
                      "px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-full text-[11px] sm:text-xs font-medium transition-all border",
                      selectedGenres.includes(genre.id)
                        ? "bg-primary border-primary text-primary-foreground"
                        : "bg-white/5 border-white/10 text-muted-foreground hover:bg-white/10 hover:text-foreground"
                    )}
                  >
                    {genre.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Sort */}
            <div>
              <p className="text-xs sm:text-sm font-semibold mb-2 sm:mb-3">Sort By</p>
              <div className="flex flex-wrap gap-1.5 sm:gap-2">
                {SORT_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => { setSortBy(opt.value); setPage(1); }}
                    className={cn(
                      "px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-full text-[11px] sm:text-xs font-medium transition-all border",
                      sortBy === opt.value
                        ? "bg-primary border-primary text-primary-foreground"
                        : "bg-white/5 border-white/10 text-muted-foreground hover:bg-white/10 hover:text-foreground"
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Rating */}
            <div>
              <p className="text-xs sm:text-sm font-semibold mb-2 sm:mb-3">Minimum Rating</p>
              <div className="flex flex-wrap gap-1.5 sm:gap-2">
                {RATING_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => { setMinRating(opt.value); setPage(1); }}
                    className={cn(
                      "flex items-center gap-1 px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-full text-[11px] sm:text-xs font-medium transition-all border",
                      minRating === opt.value
                        ? "bg-primary border-primary text-primary-foreground"
                        : "bg-white/5 border-white/10 text-muted-foreground hover:bg-white/10 hover:text-foreground"
                    )}
                  >
                    {opt.value > 0 && <Star className="h-3 w-3 fill-current" />}
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Year range */}
            <div>
              <p className="text-xs sm:text-sm font-semibold mb-2 sm:mb-3">Release Year Range</p>
              <div className="flex items-center gap-2 sm:gap-3">
                <select
                  value={fromYear ?? ""}
                  onChange={(e) => { setFromYear(e.target.value ? Number(e.target.value) : undefined); setPage(1); }}
                  className="bg-white/5 border border-white/10 rounded-lg sm:rounded-xl px-2 py-1.5 sm:px-3 sm:py-2 text-xs sm:text-sm text-foreground outline-none focus:border-primary/40"
                >
                  <option value="">From</option>
                  {Array.from({ length: CURRENT_YEAR - 1900 + 1 }, (_, i) => CURRENT_YEAR - i).map((y) => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
                <span className="text-muted-foreground text-sm">to</span>
                <select
                  value={toYear ?? ""}
                  onChange={(e) => { setToYear(e.target.value ? Number(e.target.value) : undefined); setPage(1); }}
                  className="bg-white/5 border border-white/10 rounded-lg sm:rounded-xl px-2 py-1.5 sm:px-3 sm:py-2 text-xs sm:text-sm text-foreground outline-none focus:border-primary/40"
                >
                  <option value="">To</option>
                  {Array.from({ length: CURRENT_YEAR - 1900 + 1 }, (_, i) => CURRENT_YEAR - i).map((y) => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Clear filters */}
            {/* Actions */}
            <div className="flex items-center justify-between pt-2 border-t border-white/5">
              {activeFilterCount > 0 ? (
                <Button variant="ghost" size="sm" onClick={clearFilters} className="gap-2">
                  <X className="h-3 w-3" />
                  Clear all filters
                </Button>
              ) : <span />}
              <Button variant="ghost" size="sm" onClick={() => setShowFilters(false)} className="gap-2">
                <X className="h-4 w-4" />
                Close
              </Button>
            </div>
          </div>
        )}

        {/* Active filter badges */}
        {activeFilterCount > 0 && !showFilters && (
          <div className="flex flex-wrap items-center gap-2 mb-4">
            {selectedGenres.map((id) => {
              const genre = availableGenres.find((g) => g.id === id);
              if (!genre) return null;
              return (
                <Badge key={id} className="gap-1 bg-white/10 text-foreground">
                  {genre.name}
                  <button onClick={() => toggleGenre(id)}><X className="h-3 w-3" /></button>
                </Badge>
              );
            })}
            {minRating > 0 && (
              <Badge className="gap-1 bg-white/10 text-foreground">
                {minRating}+ Stars
                <button onClick={() => setMinRating(0)}><X className="h-3 w-3" /></button>
              </Badge>
            )}
            {fromYear && (
              <Badge className="gap-1 bg-white/10 text-foreground">
                From {fromYear}
                <button onClick={() => setFromYear(undefined)}><X className="h-3 w-3" /></button>
              </Badge>
            )}
            {toYear && (
              <Badge className="gap-1 bg-white/10 text-foreground">
                To {toYear}
                <button onClick={() => setToYear(undefined)}><X className="h-3 w-3" /></button>
              </Badge>
            )}
          </div>
        )}

        {/* Results */}
        {loading ? (
          <div className="flex flex-wrap gap-4">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="w-[140px] sm:w-[180px] md:w-[200px] shrink-0">
                <div className="aspect-[2/3] rounded-2xl skeleton" />
                <div className="mt-2 h-4 w-3/4 rounded skeleton" />
                <div className="mt-1 h-3 w-1/2 rounded skeleton" />
              </div>
            ))}
          </div>
        ) : results.length > 0 ? (
          <>
            <p className="text-sm text-muted-foreground mb-4">
              {results.length} {results.length === 1 ? "result" : "results"}
              {query && ` for "${query}"`}
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              {results.map((item, i) => (
                <Fragment key={`${item.mediaType}-${item.id}-${i}`}>
                  <MediaCard
                    id={item.id}
                    mediaType={item.mediaType}
                    title={item.title}
                    posterPath={item.poster_path}
                    releaseDate={item.release_date || item.first_air_date || null}
                    voteAverage={item.vote_average}
                    overview={item.overview}
                  />
                  {(i + 1) % 12 === 0 && i < results.length - 1 && (
                    <div className="w-full flex justify-center py-2">
                      <AdRectangle />
                    </div>
                  )}
                </Fragment>
              ))}
            </div>
            {page < totalPages && (
              <div className="flex justify-center mt-8">
                <Button onClick={loadMore} disabled={loadingMore} variant="outline" size="lg" className="gap-2">
                  {loadingMore ? "Loading..." : "Load More"}
                  <ChevronDown className="h-4 w-4" />
                </Button>
              </div>
            )}
          </>
        ) : hasSearched ? (
          <div className="text-center py-20">
            <Search className="h-12 w-12 text-muted-foreground/50 mx-auto mb-4" />
            <p className="text-muted-foreground text-lg">No results found</p>
            <p className="text-muted-foreground text-sm mt-2">Try adjusting your filters or search query</p>
          </div>
        ) : null}
      </div>
    </div>
  );
}
