const TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p";

export type MediaType = "movie" | "tv";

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
