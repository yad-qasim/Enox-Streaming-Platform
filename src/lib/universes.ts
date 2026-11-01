import { tmdb, TMDBCollection, TMDBCollectionPart, TMDBMovie, TMDBTV } from "@/lib/tmdb";

/**
 * Universe definitions are intentionally lightweight.
 * Movies are pulled automatically from TMDB Collections so titles, posters,
 * dates and metadata always come from the API (never hardcoded).
 * TV series have no collection concept on TMDB, so they are listed by ID.
 */
export interface UniverseDef {
  id: string;
  name: string;
  description: string;
  /** TMDB collection IDs - all movies in these collections are pulled automatically */
  collections?: number[];
  /** Additional TMDB movie IDs not covered by a collection */
  movies?: number[];
  /** TMDB TV series IDs belonging to this universe */
  tv?: number[];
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
  collectionName?: string;
}

export interface ResolvedUniverse {
  id: string;
  name: string;
  description: string;
  posterPath: string | null;
  backdropPath: string | null;
  media: UniverseMediaItem[];
  collectionNames: string[];
}

export const universes: UniverseDef[] = [
  {
    id: "marvel",
    name: "Marvel Cinematic Universe",
    description: "The sprawling superhero saga spanning dozens of films and Disney+ series, from Iron Man to the multiverse.",
    collections: [86311],
    tv: [85271, 88396, 84958, 114053, 88329, 92749, 92782, 114502, 202555, 138501, 100757, 108545, 106990],
  },
  {
    id: "dc",
    name: "DC Universe",
    description: "DC's interconnected films and shows - Batman, Superman, Wonder Woman and beyond.",
    collections: [263, 297152, 531242, 556, 94859],
    tv: [60735, 62688, 1412, 62643, 89247, 71663, 100757],
  },
  {
    id: "star-wars",
    name: "Star Wars",
    description: "The Skywalker saga, spin-off films, and the expanding galaxy of Disney+ series.",
    collections: [10, 131312],
    tv: [82856, 83867, 92830, 114461, 100088, 202883, 114502],
  },
  {
    id: "harry-potter",
    name: "Wizarding World",
    description: "Harry Potter, Fantastic Beasts, and the magical world of Hogwarts.",
    collections: [1241, 435259],
  },
  {
    id: "middle-earth",
    name: "Middle-earth",
    description: "Tolkien's world - The Hobbit and The Lord of the Rings trilogies, plus The Rings of Power.",
    collections: [119, 121938],
    tv: [84773],
  },
  {
    id: "star-trek",
    name: "Star Trek",
    description: "Decades of exploration across the final frontier - films and series from every era.",
    collections: [115575],
    tv: [67198, 85949, 85990, 103516, 85922, 93749],
  },
  {
    id: "game-of-thrones",
    name: "World of Westeros",
    description: "Game of Thrones, House of the Dragon, and the history of the Seven Kingdoms.",
    tv: [1399, 94997],
  },
  {
    id: "james-bond",
    name: "James Bond",
    description: "25 films, six Bonds - the longest-running spy franchise in cinema.",
    collections: [645],
  },
  {
    id: "jurassic",
    name: "Jurassic Park",
    description: "Dinosaurs brought back to life, from Isla Nublar to the world itself.",
    collections: [328],
    tv: [114463],
  },
  {
    id: "fast-furious",
    name: "Fast & Furious",
    description: "Street racing turned globe-trotting heist saga - family included.",
    collections: [9485],
  },
  {
    id: "pirates",
    name: "Pirates of the Caribbean",
    description: "Captain Jack Sparrow's supernatural adventures on the high seas.",
    collections: [295],
  },
  {
    id: "indiana-jones",
    name: "Indiana Jones",
    description: "The whip-cracking archaeologist's adventures in pursuit of ancient treasures.",
    collections: [84],
  },
  {
    id: "alien",
    name: "Alien",
    description: "The xenomorph saga - in space, no one can hear you scream.",
    collections: [8091],
    tv: [197067],
  },
  {
    id: "predator",
    name: "Predator",
    description: "The ultimate hunter stalks prey across jungles, cities, and centuries.",
    collections: [399],
    movies: [1069122],
  },
  {
    id: "terminator",
    name: "Terminator",
    description: "Skynet, Judgment Day, and the machines sent back through time.",
    collections: [528],
  },
  {
    id: "matrix",
    name: "The Matrix",
    description: "Reality is a simulation - the Wachowskis' sci-fi landmark.",
    collections: [2344],
  },
  {
    id: "transformers",
    name: "Transformers",
    description: "Autobots vs. Decepticons across the Michael Bay films and beyond.",
    collections: [8650],
  },
  {
    id: "mission-impossible",
    name: "Mission: Impossible",
    description: "Ethan Hunt's death-defying espionage - it only gets bigger.",
    collections: [87359],
  },
  {
    id: "john-wick",
    name: "John Wick",
    description: "The Baba Yaga's revenge saga, plus The Continental spin-off.",
    collections: [404609],
    tv: [138501],
  },
  {
    id: "xmen",
    name: "X-Men",
    description: "Marvel's mutants - the X-Men, Wolverine, and Deadpool timelines.",
    collections: [748],
  },
  {
    id: "monsterverse",
    name: "MonsterVerse",
    description: "Godzilla, Kong, and the Titans who rule the Earth.",
    collections: [535313],
    tv: [236994],
  },
  {
    id: "avatar",
    name: "Avatar",
    description: "James Cameron's Pandora - the Na'vi saga.",
    collections: [87096],
  },
  {
    id: "hunger-games",
    name: "The Hunger Games",
    description: "Katniss Everdeen and the dystopian world of Panem.",
    collections: [131635],
  },
  {
    id: "twilight",
    name: "The Twilight Saga",
    description: "Vampires, werewolves, and the love story that defined a generation.",
    collections: [33514],
  },
  {
    id: "dune",
    name: "Dune",
    description: "Frank Herbert's epic of Arrakis, sandworms, and the spice melange.",
    collections: [726871],
    tv: [90228],
  },
  {
    id: "despicable-me",
    name: "Despicable Me",
    description: "Gru, his family, and an army of Minions.",
    collections: [86066],
  },
  {
    id: "toy-story",
    name: "Toy Story",
    description: "Woody, Buzz, and the toys that come alive when we're not looking.",
    collections: [10194],
  },
  {
    id: "shrek",
    name: "Shrek",
    description: "The ogre of Far Far Away, plus Puss in Boots spin-offs.",
    collections: [2150],
  },
  {
    id: "frozen",
    name: "Frozen",
    description: "Elsa and Anna of Arendelle - let it go.",
    collections: [386382],
  },
  {
    id: "cars",
    name: "Cars",
    description: "Lightning McQueen and the world of anthropomorphic automobiles.",
    collections: [87118],
  },
  {
    id: "how-to-train-dragon",
    name: "How to Train Your Dragon",
    description: "Hiccup and Toothless - DreamWorks' Viking dragon saga.",
    collections: [89137],
  },
  {
    id: "kung-fu-panda",
    name: "Kung Fu Panda",
    description: "Po the Dragon Warrior - skadoosh.",
    collections: [3538],
  },
  {
    id: "madagascar",
    name: "Madagascar",
    description: "Zoo animals loose in the wild - and the Penguins who steal every scene.",
    collections: [1474],
  },
  {
    id: "ice-age",
    name: "Ice Age",
    description: "Manny, Sid, Diego, and Scrat through the prehistoric era.",
    collections: [835],
  },
  {
    id: "saw",
    name: "Saw",
    description: "Jigsaw's deadly games - I want to play a game.",
    collections: [656],
  },
  {
    id: "conjuring",
    name: "The Conjuring Universe",
    description: "The Warrens' case files - Conjuring, Annabelle, The Nun, and more.",
    collections: [313086],
  },
  {
    id: "insidious",
    name: "Insidious",
    description: "Astral projection and the Further - James Wan's horror saga.",
    collections: [276299],
  },
  {
    id: "scream",
    name: "Scream",
    description: "Ghostface terrorizes Woodsboro across generations.",
    collections: [2602],
  },
  {
    id: "halloween",
    name: "Halloween",
    description: "Michael Myers - the shape of horror since 1978.",
    collections: [91361],
  },
  {
    id: "nightmare-elm-street",
    name: "A Nightmare on Elm Street",
    description: "Freddy Krueger haunts the dreams of Elm Street's children.",
    collections: [8581],
  },
  {
    id: "friday-13th",
    name: "Friday the 13th",
    description: "Jason Voorhees and the curse of Camp Crystal Lake.",
    collections: [9735],
  },
  {
    id: "planet-of-apes",
    name: "Planet of the Apes",
    description: "A world where apes rule - the classic and reboot sagas.",
    collections: [173710],
  },
  {
    id: "rocky",
    name: "Rocky & Creed",
    description: "The Italian Stallion and his legacy through Adonis Creed.",
    collections: [1575, 553717],
  },
  {
    id: "bourne",
    name: "Jason Bourne",
    description: "The amnesiac assassin unraveling Treadstone's secrets.",
    collections: [31562],
  },
  {
    id: "oceans",
    name: "Ocean's",
    description: "Danny Ocean's crew and the art of the heist.",
    collections: [304],
  },
  {
    id: "expendables",
    name: "The Expendables",
    description: "Every action legend in one mercenary team.",
    collections: [449993],
  },
  {
    id: "back-to-the-future",
    name: "Back to the Future",
    description: "Marty McFly, Doc Brown, and the DeLorean time machine.",
    collections: [264],
  },
  {
    id: "ghostbusters",
    name: "Ghostbusters",
    description: "Who you gonna call? Paranormal eliminators across generations.",
    collections: [2980],
  },
  {
    id: "die-hard",
    name: "Die Hard",
    description: "John McClane - the wrong guy in the wrong place at the wrong time. Yippee-ki-yay.",
    collections: [1570],
  },
  {
    id: "mad-max",
    name: "Mad Max",
    description: "The wasteland saga of Max Rockatansky and Furiosa.",
    collections: [8945],
  },
  {
    id: "men-in-black",
    name: "Men in Black",
    description: "The secret agency policing Earth's alien population.",
    collections: [86055],
  },
  {
    id: "tomb-raider",
    name: "Tomb Raider",
    description: "Lara Croft - the world's most famous archaeologist-adventurer.",
    collections: [219788],
  },
  {
    id: "godzilla",
    name: "Godzilla (Toho)",
    description: "The King of the Monsters - decades of Japanese kaiju cinema.",
    collections: [374512],
  },
  {
    id: "spider-man",
    name: "Spider-Man",
    description: "Every wall-crawler - Tobey, Andrew, Tom, and the animated Spider-Verse.",
    collections: [556],
    movies: [324857, 569094],
  },
  {
    id: "sonic",
    name: "Sonic the Hedgehog",
    description: "Gotta go fast - the blue blur's live-action adventures.",
    collections: [720879],
    tv: [205136],
  },
  {
    id: "super-mario",
    name: "Super Mario",
    description: "The Mushroom Kingdom on the big screen.",
    movies: [502356, 1167822],
  },
  {
    id: "narnia",
    name: "The Chronicles of Narnia",
    description: "Through the wardrobe - C.S. Lewis's magical world.",
    collections: [420],
  },
  {
    id: "blade-runner",
    name: "Blade Runner",
    description: "Replicants, rain, and Ridley Scott's neon noir.",
    movies: [78, 335984],
  },
  {
    id: "alien-vs-predator",
    name: "Alien vs. Predator",
    description: "Whoever wins, we lose - the crossover films.",
    collections: [416234],
  },
  {
    id: "mummy",
    name: "The Mummy",
    description: "Ancient Egyptian curses and Brendan Fraser's adventure trilogy.",
    collections: [1733],
  },
  {
    id: "kingsman",
    name: "Kingsman",
    description: "Manners maketh man - the Savile Row spy agency.",
    collections: [375574],
  },
  {
    id: "knives-out",
    name: "Knives Out",
    description: "Benoit Blanc's stylish murder mysteries.",
    collections: [661335],
  },
  {
    id: "karate-kid",
    name: "The Karate Kid / Cobra Kai",
    description: "Wax on, wax off - from Daniel LaRusso to Cobra Kai.",
    collections: [2591],
    tv: [77169],
  },
  {
    id: "stranger-things",
    name: "Stranger Things Universe",
    description: "Hawkins, the Upside Down, and the kids who fought Vecna.",
    tv: [66732],
  },
  {
    id: "walking-dead",
    name: "The Walking Dead",
    description: "The zombie apocalypse saga - flagship show and its spin-offs.",
    tv: [1402, 62286, 94405, 136815, 194586, 211684],
  },
  {
    id: "breaking-bad",
    name: "Breaking Bad Universe",
    description: "Walter White's empire, Saul Goodman's story, and El Camino.",
    tv: [1396, 60059],
    movies: [559969],
  },
  {
    id: "the-boys",
    name: "The Boys Universe",
    description: "Vought's supes and the vigilantes hunting them - plus Gen V.",
    tv: [76479, 205715],
  },
];

export function getUniverseDef(id: string): UniverseDef | undefined {
  return universes.find((u) => u.id === id);
}

export function getAllUniverseDefs(): UniverseDef[] {
  return universes;
}

/**
 * Resolve a universe definition into fully-hydrated data from TMDB.
 * All titles, posters, runtimes etc. come from the API.
 */
export async function resolveUniverse(def: UniverseDef): Promise<ResolvedUniverse> {
  const media: UniverseMediaItem[] = [];
  const collectionNames: string[] = [];
  let posterPath: string | null = null;
  let backdropPath: string | null = null;

  const collectionJobs = (def.collections ?? []).map(async (cid) => {
    try {
      const col: TMDBCollection = await tmdb.collections.details(cid);
      collectionNames.push(col.name);
      if (!posterPath && col.poster_path) posterPath = col.poster_path;
      if (!backdropPath && col.backdrop_path) backdropPath = col.backdrop_path;
      for (const part of col.parts) {
        media.push(partToMediaItem(part, col.name));
      }
    } catch {
      // Skip collections that fail to load
    }
  });

  const movieJobs = (def.movies ?? []).map(async (mid) => {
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
      // Skip
    }
  });

  const tvJobs = (def.tv ?? []).map(async (tid) => {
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
      // Skip
    }
  });

  await Promise.all([...collectionJobs, ...movieJobs, ...tvJobs]);

  // Deduplicate by id+type and sort chronologically
  const seen = new Set<string>();
  const deduped = media.filter((item) => {
    const key = `${item.mediaType}-${item.id}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  deduped.sort((a, b) => {
    const da = a.releaseDate ? new Date(a.releaseDate).getTime() : Infinity;
    const db = b.releaseDate ? new Date(b.releaseDate).getTime() : Infinity;
    return da - db;
  });

  // Fallback images from first media item
  const withPoster = deduped.find((m) => m.posterPath);
  const withBackdrop = deduped.find((m) => m.backdropPath);
  if (!posterPath && withPoster) posterPath = withPoster.posterPath;
  if (!backdropPath && withBackdrop) backdropPath = withBackdrop.backdropPath;

  return {
    id: def.id,
    name: def.name,
    description: def.description,
    posterPath,
    backdropPath,
    media: deduped,
    collectionNames,
  };
}

function partToMediaItem(part: TMDBCollectionPart, collectionName: string): UniverseMediaItem {
  return {
    id: part.id,
    mediaType: "movie",
    title: part.title,
    posterPath: part.poster_path,
    backdropPath: part.backdrop_path,
    releaseDate: part.release_date,
    voteAverage: part.vote_average ?? 0,
    overview: part.overview,
    collectionName,
  };
}

/**
 * Lightweight index resolution - returns just enough for universe cards
 * without fetching every media item's full details.
 */
export interface UniverseCardData {
  id: string;
  name: string;
  description: string;
  posterPath: string | null;
  backdropPath: string | null;
  itemCount: number;
}

export async function resolveUniverseCards(): Promise<UniverseCardData[]> {
  const cards = await Promise.all(
    universes.map(async (def): Promise<UniverseCardData> => {
      let posterPath: string | null = null;
      let backdropPath: string | null = null;
      let itemCount = (def.movies?.length ?? 0) + (def.tv?.length ?? 0);

      const collectionResults = await Promise.all(
        (def.collections ?? []).map(async (cid) => {
          try {
            return await tmdb.collections.details(cid);
          } catch {
            return null;
          }
        })
      );

      for (const col of collectionResults) {
        if (!col) continue;
        itemCount += col.parts.length;
        if (!posterPath && col.poster_path) posterPath = col.poster_path;
        if (!backdropPath && col.backdrop_path) backdropPath = col.backdrop_path;
      }

      // If no collection images, fetch one representative title for art
      if (!posterPath && (def.movies?.length || def.tv?.length)) {
        try {
          if (def.movies?.length) {
            const m = await tmdb.movies.details(def.movies[0]);
            posterPath = m.poster_path;
            backdropPath = m.backdrop_path;
          } else if (def.tv?.length) {
            const t = await tmdb.tv.details(def.tv[0]);
            posterPath = t.poster_path;
            backdropPath = t.backdrop_path;
          }
        } catch {
          // no art
        }
      }

      return {
        id: def.id,
        name: def.name,
        description: def.description,
        posterPath,
        backdropPath,
        itemCount,
      };
    })
  );
  return cards;
}
