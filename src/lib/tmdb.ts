const TMDB_BASE_URL = "https://api.themoviedb.org/3";
const TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p";
import { cachedFetch } from "@/lib/cache";

export const tmdbImage = {
  poster: (path: string | null | undefined, size: "w92" | "w154" | "w185" | "w342" | "w500" | "original" = "w342") =>
    path ? `${TMDB_IMAGE_BASE}/${size}${path}` : null,
  backdrop: (path: string | null | undefined, size: "w300" | "w780" | "w1280" | "original" = "w1280") =>
    path ? `${TMDB_IMAGE_BASE}/${size}${path}` : null,
  profile: (path: string | null | undefined, size: "w45" | "w185" | "h632" | "original" = "w185") =>
    path ? `${TMDB_IMAGE_BASE}/${size}${path}` : null,
  still: (path: string | null | undefined, size: "w92" | "w185" | "w300" | "original" = "w300") =>
    path ? `${TMDB_IMAGE_BASE}/${size}${path}` : null,
  logo: (path: string | null | undefined, size: "w45" | "w92" | "w154" | "w185" | "w300" | "w500" | "original" = "w185") =>
    path ? `${TMDB_IMAGE_BASE}/${size}${path}` : null,
};

export interface TMDBPageResponse<T> {
  page: number;
  results: T[];
  total_pages: number;
  total_results: number;
}

export interface TMDBMovie {
  id: number;
  title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string | null;
  vote_average: number;
  vote_count: number;
  genre_ids?: number[];
  runtime?: number;
  genres?: TMDBGenre[];
  budget?: number;
  revenue?: number;
  production_companies?: TMDBCompany[];
  status?: string;
  tagline?: string;
  imdb_id?: string;
  homepage?: string;
  original_language?: string;
  original_title?: string;
  belongs_to_collection?: { id: number; name: string; poster_path: string | null; backdrop_path: string | null } | null;
}

export interface TMDBTV {
  id: number;
  name: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  first_air_date: string | null;
  last_air_date: string | null;
  vote_average: number;
  vote_count: number;
  genre_ids?: number[];
  genres?: TMDBGenre[];
  episode_run_time?: number[];
  number_of_seasons?: number;
  number_of_episodes?: number;
  status?: string;
  tagline?: string;
  homepage?: string;
  original_language?: string;
  original_name?: string;
  networks?: TMDBNetwork[];
  production_companies?: TMDBCompany[];
  seasons?: TMDBSeason[];
  type?: string;
  in_production?: boolean;
  languages?: string[];
  origin_country?: string[];
  created_by?: { id: number; name: string; profile_path: string | null }[];
}

export interface TMDBGenre {
  id: number;
  name: string;
}

export interface TMDBCompany {
  id: number;
  name: string;
  logo_path: string | null;
  origin_country: string;
}

export interface TMDBNetwork {
  id: number;
  name: string;
  logo_path: string | null;
  origin_country: string;
}

export interface TMDBSeason {
  id: number;
  name: string;
  overview: string;
  poster_path: string | null;
  season_number: number;
  episode_count: number;
  air_date: string | null;
  episodes?: TMDBEpisode[];
}

export interface TMDBEpisode {
  id: number;
  name: string;
  overview: string;
  still_path: string | null;
  episode_number: number;
  season_number: number;
  air_date: string | null;
  runtime: number | null;
  vote_average: number;
  vote_count: number;
}

export interface TMDBCast {
  id: number;
  name: string;
  character: string;
  profile_path: string | null;
  order: number;
}

export interface TMDBCrew {
  id: number;
  name: string;
  job: string;
  department: string;
  profile_path: string | null;
}

export interface TMDBCredits {
  cast: TMDBCast[];
  crew: TMDBCrew[];
}

export interface TMDBVideo {
  id: string;
  key: string;
  name: string;
  site: string;
  type: string;
  official: boolean;
  published_at: string;
}

export interface TMDBReview {
  id: string;
  author: string;
  content: string;
  rating: number | null;
  created_at: string;
  author_details: {
    name: string;
    username: string;
    avatar_path: string | null;
    rating: number | null;
  };
}

export interface TMDBPerson {
  id: number;
  name: string;
  profile_path: string | null;
  known_for_department: string;
  known_for?: TMDBMovie[] | TMDBTV[];
}

export interface TMDBCollection {
  id: number;
  name: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  parts: TMDBCollectionPart[];
}

export interface TMDBCollectionPart {
  id: number;
  title: string;
  original_title?: string;
  overview?: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string | null;
  media_type?: string;
  adult?: boolean;
  vote_average?: number;
  vote_count?: number;
  genre_ids?: number[];
  popularity?: number;
}

export interface TMDBCollectionSearchResult {
  id: number;
  name: string;
  original_language?: string;
  overview?: string;
  poster_path: string | null;
  backdrop_path: string | null;
}

export type MediaType = "movie" | "tv";

export type SearchResultMediaType = MediaType | "person";

export interface MediaItem {
  id: number;
  mediaType: MediaType;
  title: string;
  overview: string;
  posterPath: string | null;
  backdropPath: string | null;
  releaseDate: string | null;
  voteAverage: number;
  voteCount: number;
  genreIds?: number[];
}

async function tmdbFetch<T>(path: string, params?: Record<string, string | number | boolean>): Promise<T> {
  const url = new URL(`${TMDB_BASE_URL}${path}`);
  url.searchParams.set("api_key", process.env.TMDB_API_KEY ?? "");
  url.searchParams.set("language", "en-US");

  if (params) {
    for (const [key, value] of Object.entries(params)) {
      url.searchParams.set(key, String(value));
    }
  }

  const cacheKey = url.toString();

  return cachedFetch<T>(cacheKey, async () => {
    const res = await fetch(cacheKey, {
      next: { revalidate: 3600 },
    });

    if (!res.ok) {
      throw new Error(`TMDB API error: ${res.status} ${res.statusText}`);
    }

    return res.json() as Promise<T>;
  }, 300);
}

function normalizeMedia(item: Record<string, unknown> & { id: number; media_type?: MediaType }): MediaItem {
  const isTV = item.media_type === "tv" || (!item.media_type && "name" in item && !("title" in item));
  return {
    id: item.id,
    mediaType: isTV ? "tv" : "movie",
    title: (isTV ? item.name : item.title) as string,
    overview: (item.overview as string) ?? "",
    posterPath: (item.poster_path as string | null) ?? null,
    backdropPath: (item.backdrop_path as string | null) ?? null,
    releaseDate: (isTV ? item.first_air_date : item.release_date) as string | null,
    voteAverage: (item.vote_average as number) ?? 0,
    voteCount: (item.vote_count as number) ?? 0,
    genreIds: item.genre_ids as number[] | undefined,
  };
}

export const tmdb = {
  image: tmdbImage,

  trending: {
    movies: (timeWindow: "day" | "week" = "week") =>
      tmdbFetch<TMDBPageResponse<TMDBMovie>>(`/trending/movie/${timeWindow}`),
    tv: (timeWindow: "day" | "week" = "week") =>
      tmdbFetch<TMDBPageResponse<TMDBTV>>(`/trending/tv/${timeWindow}`),
    all: (timeWindow: "day" | "week" = "week") =>
      tmdbFetch<TMDBPageResponse<TMDBMovie & TMDBTV & { media_type: SearchResultMediaType }>>(`/trending/all/${timeWindow}`),
  },

  movies: {
    popular: (page = 1) => tmdbFetch<TMDBPageResponse<TMDBMovie>>(`/movie/popular`, { page }),
    topRated: (page = 1) => tmdbFetch<TMDBPageResponse<TMDBMovie>>(`/movie/top_rated`, { page }),
    upcoming: (page = 1) => tmdbFetch<TMDBPageResponse<TMDBMovie>>(`/movie/upcoming`, { page }),
    nowPlaying: (page = 1) => tmdbFetch<TMDBPageResponse<TMDBMovie>>(`/movie/now_playing`, { page }),
    details: (id: number) => tmdbFetch<TMDBMovie>(`/movie/${id}`, { append_to_response: "credits,videos,recommendations,similar,reviews,images,release_dates" }),
    credits: (id: number) => tmdbFetch<TMDBCredits>(`/movie/${id}/credits`),
    videos: (id: number) => tmdbFetch<{ results: TMDBVideo[] }>(`/movie/${id}/videos`),
    recommendations: (id: number, page = 1) => tmdbFetch<TMDBPageResponse<TMDBMovie>>(`/movie/${id}/recommendations`, { page }),
    similar: (id: number, page = 1) => tmdbFetch<TMDBPageResponse<TMDBMovie>>(`/movie/${id}/similar`, { page }),
    reviews: (id: number, page = 1) => tmdbFetch<TMDBPageResponse<TMDBReview>>(`/movie/${id}/reviews`, { page }),
  },

  tv: {
    popular: (page = 1) => tmdbFetch<TMDBPageResponse<TMDBTV>>(`/tv/popular`, { page }),
    topRated: (page = 1) => tmdbFetch<TMDBPageResponse<TMDBTV>>(`/tv/top_rated`, { page }),
    airingToday: (page = 1, timezone?: string) =>
      tmdbFetch<TMDBPageResponse<TMDBTV>>(`/tv/airing_today`, { page, ...(timezone ? { timezone } : {}) }),
    onTheAir: (page = 1) => tmdbFetch<TMDBPageResponse<TMDBTV>>(`/tv/on_the_air`, { page }),
    details: (id: number) => tmdbFetch<TMDBTV & { external_ids?: { imdb_id?: string | null; tvdb_id?: number | null } }>(`/tv/${id}`, { append_to_response: "credits,videos,recommendations,similar,reviews,images,aggregate_credits,external_ids" }),
    season: (id: number, seasonNumber: number) => tmdbFetch<TMDBSeason>(`/tv/${id}/season/${seasonNumber}`),
    recommendations: (id: number, page = 1) => tmdbFetch<TMDBPageResponse<TMDBTV>>(`/tv/${id}/recommendations`, { page }),
    similar: (id: number, page = 1) => tmdbFetch<TMDBPageResponse<TMDBTV>>(`/tv/${id}/similar`, { page }),
    reviews: (id: number, page = 1) => tmdbFetch<TMDBPageResponse<TMDBReview>>(`/tv/${id}/reviews`, { page }),
  },

  search: {
    multi: (query: string, page = 1) =>
      tmdbFetch<TMDBPageResponse<TMDBMovie & TMDBTV & TMDBPerson & { media_type: SearchResultMediaType }>>(`/search/multi`, { query, page, include_adult: false }),
    movies: (query: string, page = 1) =>
      tmdbFetch<TMDBPageResponse<TMDBMovie>>(`/search/movie`, { query, page, include_adult: false }),
    tv: (query: string, page = 1) =>
      tmdbFetch<TMDBPageResponse<TMDBTV>>(`/search/tv`, { query, page, include_adult: false }),
    person: (query: string, page = 1) =>
      tmdbFetch<TMDBPageResponse<TMDBPerson>>(`/search/person`, { query, page, include_adult: false }),
    collections: (query: string, page = 1) =>
      tmdbFetch<TMDBPageResponse<TMDBCollectionSearchResult>>(`/search/collection`, { query, page, include_adult: false }),
  },

  person: {
    details: (id: number) =>
      tmdbFetch<TMDBPerson & { birthday: string | null; deathday: string | null; place_of_birth: string | null; biography: string; homepage: string | null; also_known_as: string[] }>(`/person/${id}`),
    movieCredits: (id: number) =>
      tmdbFetch<{ cast: Array<{ id: number; title: string; poster_path: string | null; release_date: string; character: string; popularity: number }>; crew: Array<{ id: number; title: string; job: string }> }>(`/person/${id}/movie_credits`),
    tvCredits: (id: number) =>
      tmdbFetch<{ cast: Array<{ id: number; name: string; poster_path: string | null; first_air_date: string; character: string; popularity: number; episode_count: number }>; crew: Array<{ id: number; name: string; job: string }> }>(`/person/${id}/tv_credits`),
    combinedCredits: (id: number) =>
      tmdbFetch<{ cast: Array<{ id: number; title?: string; name?: string; poster_path: string | null; release_date?: string; first_air_date?: string; character: string; media_type: string; popularity: number; vote_average?: number; overview?: string }>; crew: Array<{ id: number; title?: string; name?: string; poster_path: string | null; release_date?: string; first_air_date?: string; job: string; department?: string; media_type: string; popularity: number; vote_average?: number; overview?: string }> }>(`/person/${id}/combined_credits`),
  },

  genres: {
    movies: () => tmdbFetch<{ genres: TMDBGenre[] }>(`/genre/movie/list`),
    tv: () => tmdbFetch<{ genres: TMDBGenre[] }>(`/genre/tv/list`),
  },

  collections: {
    details: (id: number) => tmdbFetch<TMDBCollection>(`/collection/${id}`),
  },

  discover: {
    movies: (params: {
      page?: number;
      genres?: number[];
      year?: number;
      fromYear?: number;
      toYear?: number;
      sortBy?: string;
      minRating?: number;
      maxRating?: number;
      keywords?: string;
      withRuntime?: { gte?: number; lte?: number };
      includeAdult?: boolean;
    } = {}) => {
      const query: Record<string, string | number | boolean> = {
        page: params.page ?? 1,
        include_adult: params.includeAdult ?? false,
        "vote_count.gte": 50,
      };
      if (params.genres?.length) query.with_genres = params.genres.join(",");
      if (params.year) query.primary_release_year = params.year;
      if (params.fromYear) query["primary_release_date.gte"] = `${params.fromYear}-01-01`;
      if (params.toYear) query["primary_release_date.lte"] = `${params.toYear}-12-31`;
      if (params.sortBy) query.sort_by = params.sortBy;
      if (params.minRating) query["vote_average.gte"] = params.minRating;
      if (params.maxRating) query["vote_average.lte"] = params.maxRating;
      if (params.keywords) query.with_keywords = params.keywords;
      if (params.withRuntime?.gte) query["with_runtime.gte"] = params.withRuntime.gte;
      if (params.withRuntime?.lte) query["with_runtime.lte"] = params.withRuntime.lte;
      return tmdbFetch<TMDBPageResponse<TMDBMovie>>(`/discover/movie`, query);
    },
    tv: (params: {
      page?: number;
      genres?: number[];
      year?: number;
      fromYear?: number;
      toYear?: number;
      sortBy?: string;
      minRating?: number;
      maxRating?: number;
      keywords?: string;
      includeAdult?: boolean;
    } = {}) => {
      const query: Record<string, string | number | boolean> = {
        page: params.page ?? 1,
        include_adult: params.includeAdult ?? false,
        "vote_count.gte": 50,
      };
      if (params.genres?.length) query.with_genres = params.genres.join(",");
      if (params.year) query.first_air_date_year = params.year;
      if (params.fromYear) query["first_air_date.gte"] = `${params.fromYear}-01-01`;
      if (params.toYear) query["first_air_date.lte"] = `${params.toYear}-12-31`;
      if (params.sortBy) query.sort_by = params.sortBy;
      if (params.minRating) query["vote_average.gte"] = params.minRating;
      if (params.maxRating) query["vote_average.lte"] = params.maxRating;
      if (params.keywords) query.with_keywords = params.keywords;
      return tmdbFetch<TMDBPageResponse<TMDBTV>>(`/discover/tv`, query);
    },
  },

  normalize: normalizeMedia,

  async getHomeData() {
    const [trendingMovies, trendingTV, popularMovies, popularTV, topRatedMovies, topRatedTV, upcomingMovies, airingToday] =
      await Promise.all([
        this.trending.movies("week"),
        this.trending.tv("week"),
        this.movies.popular(),
        this.tv.popular(),
        this.movies.topRated(),
        this.tv.topRated(),
        this.movies.upcoming(),
        this.tv.airingToday(),
      ]);

    return {
      trendingMovies: trendingMovies.results,
      trendingTV: trendingTV.results,
      popularMovies: popularMovies.results,
      popularTV: popularTV.results,
      topRatedMovies: topRatedMovies.results,
      topRatedTV: topRatedTV.results,
      upcomingMovies: upcomingMovies.results,
      airingToday: airingToday.results,
    };
  },

  async getFeaturedContent() {
    const trending = await this.trending.all("week");
    const top = trending.results
      .filter((item) => item.backdrop_path && item.overview)
      .slice(0, 8);
    return top;
  },
};
