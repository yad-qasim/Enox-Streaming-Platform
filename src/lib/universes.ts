import { tmdb, TMDBCollection, TMDBCollectionPart, TMDBMovie, TMDBTV } from "@/lib/tmdb";

/**
 * Universes are DISCOVERED AUTOMATICALLY from TMDB.
 *
 * Movies: TMDB marks every film that belongs to a franchise with
 * `belongs_to_collection`. We scan the most popular / top-rated /
 * trending movies, collect the collections they belong to, and each
 * collection becomes a "universe" card. Membership is defined by TMDB
 * itself, so content is always correct - no hardcoded lists.
 *
 * TV series: TMDB has no collection concept for shows, so a small set
 * of shared TV universes is defined by series ID only (names, posters,
 * etc. still come from the API).
 */

export interface TvUniverseDef {
  id: string;
  name: string;
  description: string;
  /** TMDB TV series IDs belonging to this universe */
  tv: number[];
}

export interface UniverseMediaItem {
  id: number;
  mediaType: "movie" | "tv";
  title: string;
  posterPath: string | null;
  backdropPath: string | null;
  releaseDate: string | null;
  voteAverage: number;
  overview?: string;
  runtime?: number;
  episodeCount?: number;
  seasonCount?: number;
}

export interface ResolvedUniverse {
  id: string;
  name: string;
  description: string;
  posterPath: string | null;
  backdropPath: string | null;
  media: UniverseMediaItem[];
}

export interface UniverseCardData {
  id: string;
  name: string;
  description: string;
  posterPath: string | null;
  backdropPath: string | null;
  itemCount: number;
  kind: "collection" | "tv";
}

// ---------------------------------------------------------------------------
// Curated shared-TV universes (TMDB has no TV "collections")
// ---------------------------------------------------------------------------

export const tvUniverses: TvUniverseDef[] = [
  {
    id: "marvel-series",
    name: "Marvel Series",
    description: "MCU-connected live-action series - WandaVision, Loki, Daredevil and more.",
    tv: [85271, 88396, 84958, 88329, 92749, 92782, 61889],
  },
  {
    id: "star-wars-series",
    name: "Star Wars Series",
    description: "Live-action and animated series from a galaxy far, far away.",
    tv: [82856, 83867, 92830, 114461],
  },
  {
    id: "star-trek-series",
    name: "Star Trek Series",
    description: "The modern Trek era - Discovery, Picard, Strange New Worlds and more.",
    tv: [67198, 85949, 85990, 103516, 85922],
  },
  {
    id: "westeros",
    name: "World of Westeros",
    description: "Game of Thrones and House of the Dragon - the Seven Kingdoms saga.",
    tv: [1399, 94997],
  },
  {
    id: "arrowverse",
    name: "Arrowverse",
    description: "The CW's shared DC universe - Arrow, The Flash, Supergirl and more.",
    tv: [1412, 60735, 62688, 62643, 71663],
  },
  {
    id: "walking-dead",
    name: "The Walking Dead",
    description: "The zombie apocalypse saga - the flagship show and its spin-offs.",
    tv: [1402, 62286],
  },
  {
    id: "breaking-bad",
    name: "Breaking Bad Universe",
    description: "Walter White's empire and Saul Goodman's story - plus El Camino.",
    tv: [1396, 60059],
  },
  {
    id: "the-boys",
    name: "The Boys Universe",
    description: "Vought's supes and the vigilantes hunting them - including Gen V.",
    tv: [76479, 205715],
  },
  {
    id: "middle-earth-tv",
    name: "Middle-earth",
    description: "Tolkien's Second Age - The Lord of the Rings: The Rings of Power.",
    tv: [84773],
  },
  {
    id: "whoniverse",
    name: "Whoniverse",
    description: "Doctor Who and its spin-offs - the longest-running sci-fi universe.",
    tv: [57243, 424],
  },
  {
    id: "stranger-things",
    name: "Stranger Things",
    description: "Hawkins, the Upside Down, and the kids who fought Vecna.",
    tv: [66732],
  },
];

/** Extra movies attached to a TV universe (e.g. El Camino for Breaking Bad) */
const tvUniverseExtraMovies: Record<string, number[]> = {
  "breaking-bad": [559969],
};

export function getTvUniverseDef(id: string): TvUniverseDef | undefined {
  return tvUniverses.find((u) => u.id === id);
}

// ---------------------------------------------------------------------------
// Automatic movie-universe discovery
// ---------------------------------------------------------------------------

const MAX_DISCOVERY_COLLECTIONS = 60;

interface DiscoveredCollection {
  id: number;
  name: string;
  posterPath: string | null;
  backdropPath: string | null;
  hits: number; // how many top movies belong to it
}

/**
 * Scan top/popular/trending movies, read `belongs_to_collection` from each,
 * and rank the collections by how often they appear.
 */
async function discoverCollections(): Promise<DiscoveredCollection[]> {
  const lists = await Promise.all([
    tmdb.movies.popular(1),
    tmdb.movies.popular(2),
    tmdb.movies.popular(3),
    tmdb.movies.topRated(1),
    tmdb.trending.movies("week"),
    tmdb.movies.nowPlaying(1),
  ]);

  const movieIds = new Set<number>();
  for (const list of lists) {
    for (const m of list.results) movieIds.add(m.id);
  }

  const details = await Promise.all(
    [...movieIds].map(async (id) => {
      try {
        return await tmdb.movies.details(id);
      } catch {
        return null;
      }
    })
  );

  const map = new Map<number, DiscoveredCollection>();
  for (const movie of details) {
    const col = movie?.belongs_to_collection;
    if (!col) continue;
    const existing = map.get(col.id);
    if (existing) {
      existing.hits += 1;
      if (!existing.posterPath && col.poster_path) existing.posterPath = col.poster_path;
      if (!existing.backdropPath && col.backdrop_path) existing.backdropPath = col.backdrop_path;
    } else {
      map.set(col.id, {
        id: col.id,
        name: col.name,
        posterPath: col.poster_path,
        backdropPath: col.backdrop_path,
        hits: 1,
      });
    }
  }

  return [...map.values()]
    .sort((a, b) => b.hits - a.hits)
    .slice(0, MAX_DISCOVERY_COLLECTIONS);
}

function stripCollectionSuffix(name: string): string {
  return name.replace(/\s+collection$/i, "").trim();
}

function partToMediaItem(part: TMDBCollectionPart): UniverseMediaItem {
  return {
    id: part.id,
    mediaType: "movie",
    title: part.title,
    posterPath: part.poster_path,
    backdropPath: part.backdrop_path,
    releaseDate: part.release_date,
    voteAverage: part.vote_average ?? 0,
    overview: part.overview,
  };
}

// ---------------------------------------------------------------------------
// Cards for the /universes index page
// ---------------------------------------------------------------------------

export async function resolveUniverseCards(): Promise<UniverseCardData[]> {
  const collections = await discoverCollections();

  const cards = await Promise.all(
    collections.map(async (col): Promise<UniverseCardData> => {
      let itemCount = col.hits;
      let posterPath = col.posterPath;
      let backdropPath = col.backdropPath;
      let description = "";

      try {
        const details = await tmdb.collections.details(col.id);
        itemCount = details.parts.length;
        if (!posterPath && details.poster_path) posterPath = details.poster_path;
        if (!backdropPath && details.backdrop_path) backdropPath = details.backdrop_path;
        description = details.overview ?? "";
      } catch {
        // keep what we have
      }

      return {
        id: `col-${col.id}`,
        name: stripCollectionSuffix(col.name),
        description,
        posterPath,
        backdropPath,
        itemCount,
        kind: "collection",
      };
    })
  );

  const tvCards = await Promise.all(
    tvUniverses.map(async (def): Promise<UniverseCardData> => {
      let posterPath: string | null = null;
      let backdropPath: string | null = null;
      try {
        const first = await tmdb.tv.details(def.tv[0]);
        posterPath = first.poster_path;
        backdropPath = first.backdrop_path;
      } catch {
        // no art
      }
      return {
        id: def.id,
        name: def.name,
        description: def.description,
        posterPath,
        backdropPath,
        itemCount: def.tv.length + (tvUniverseExtraMovies[def.id]?.length ?? 0),
        kind: "tv",
      };
    })
  );

  return [...cards, ...tvCards];
}

// ---------------------------------------------------------------------------
// Detail resolution for /universes/[id]
// ---------------------------------------------------------------------------

export async function resolveUniverse(id: string): Promise<ResolvedUniverse | null> {
  if (id.startsWith("col-")) {
    return resolveCollectionUniverse(id);
  }
  const tvDef = getTvUniverseDef(id);
  if (tvDef) {
    return resolveTvUniverse(tvDef);
  }
  return null;
}

async function resolveCollectionUniverse(id: string): Promise<ResolvedUniverse | null> {
  const collectionId = Number(id.slice(4));
  if (!Number.isFinite(collectionId)) return null;

  let col: TMDBCollection;
  try {
    col = await tmdb.collections.details(collectionId);
  } catch {
    return null;
  }

  const media = col.parts
    .map(partToMediaItem)
    .sort((a, b) => {
      const da = a.releaseDate ? new Date(a.releaseDate).getTime() : Infinity;
      const db = b.releaseDate ? new Date(b.releaseDate).getTime() : Infinity;
      return da - db;
    });

  // Grab runtime for each movie (nice-to-have; failures are skipped)
  await Promise.all(
    media.map(async (item) => {
      try {
        const m = await tmdb.movies.details(item.id);
        item.runtime = m.runtime;
      } catch {
        // skip
      }
    })
  );

  return {
    id,
    name: stripCollectionSuffix(col.name),
    description: col.overview,
    posterPath: col.poster_path ?? media.find((m) => m.posterPath)?.posterPath ?? null,
    backdropPath: col.backdrop_path ?? media.find((m) => m.backdropPath)?.backdropPath ?? null,
    media,
  };
}

async function resolveTvUniverse(def: TvUniverseDef): Promise<ResolvedUniverse> {
  const media: UniverseMediaItem[] = [];
  let posterPath: string | null = null;
  let backdropPath: string | null = null;

  const jobs = def.tv.map(async (tid) => {
    try {
      const t: TMDBTV = await tmdb.tv.details(tid);
      media.push({
        id: t.id,
        mediaType: "tv",
        title: t.name,
        posterPath: t.poster_path,
        backdropPath: t.backdrop_path,
        releaseDate: t.first_air_date,
        voteAverage: t.vote_average,
        overview: t.overview,
        episodeCount: t.number_of_episodes,
        seasonCount: t.number_of_seasons,
      });
      if (!posterPath && t.poster_path) posterPath = t.poster_path;
      if (!backdropPath && t.backdrop_path) backdropPath = t.backdrop_path;
    } catch {
      // skip
    }
  });

  const movieJobs = (tvUniverseExtraMovies[def.id] ?? []).map(async (mid) => {
    try {
      const m: TMDBMovie = await tmdb.movies.details(mid);
      media.push({
        id: m.id,
        mediaType: "movie",
        title: m.title,
        posterPath: m.poster_path,
        backdropPath: m.backdrop_path,
        releaseDate: m.release_date,
        voteAverage: m.vote_average,
        overview: m.overview,
        runtime: m.runtime,
      });
      if (!posterPath && m.poster_path) posterPath = m.poster_path;
      if (!backdropPath && m.backdrop_path) backdropPath = m.backdrop_path;
    } catch {
      // skip
    }
  });

  await Promise.all([...jobs, ...movieJobs]);

  media.sort((a, b) => {
    const da = a.releaseDate ? new Date(a.releaseDate).getTime() : Infinity;
    const db = b.releaseDate ? new Date(b.releaseDate).getTime() : Infinity;
    return da - db;
  });

  return {
    id: def.id,
    name: def.name,
    description: def.description,
    posterPath,
    backdropPath,
    media,
  };
}
