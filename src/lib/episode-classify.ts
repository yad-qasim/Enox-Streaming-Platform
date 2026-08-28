export type EpisodeType = "essential" | "filler" | "fanservice" | "clip" | "special";

export interface EpisodeClassification {
  type: EpisodeType;
  label: string;
  description: string;
  color: string;
  badgeClass: string;
}

const CLASSIFICATIONS: Record<EpisodeType, EpisodeClassification> = {
  essential: {
    type: "essential",
    label: "Canon",
    description: "Core storyline — essential to the plot",
    color: "text-emerald-400",
    badgeClass: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  },
  filler: {
    type: "filler",
    label: "Filler",
    description: "Standalone episode — not part of the main arc",
    color: "text-amber-400",
    badgeClass: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  },
  fanservice: {
    type: "fanservice",
    label: "Bonus",
    description: "Supplementary content — no plot progression",
    color: "text-sky-400",
    badgeClass: "bg-sky-500/15 text-sky-400 border-sky-500/30",
  },
  clip: {
    type: "clip",
    label: "Clip Show",
    description: "Recap or compilation — no new content",
    color: "text-purple-400",
    badgeClass: "bg-purple-500/15 text-purple-400 border-purple-500/30",
  },
  special: {
    type: "special",
    label: "Special",
    description: "Special episode — outside regular continuity",
    color: "text-rose-400",
    badgeClass: "bg-rose-500/15 text-rose-400 border-rose-500/30",
  },
};

export function classifyEpisode(episode: {
  name: string;
  overview: string;
  episode_number: number;
  season_number: number;
  runtime: number | null;
  vote_average: number;
  vote_count: number;
}): EpisodeClassification {
  const name = episode.name.toLowerCase();
  const overview = (episode.overview || "").toLowerCase();

  // Clip shows / recaps
  if (
    name.includes("recap") ||
    name.includes("clip") ||
    name.includes("retrospective") ||
    name.includes("previously") ||
    name.includes("the story so far") ||
    overview.includes("recap") ||
    overview.includes("look back") ||
    overview.includes("clips from")
  ) {
    return CLASSIFICATIONS.clip;
  }

  // Special episodes (season 0 or very high episode numbers)
  if (episode.season_number === 0) {
    return CLASSIFICATIONS.special;
  }

  // Filler detection heuristics
  const fillerKeywords = [
    "beach", "festival", "hot spring", "onsen", "swimsuit", "bathing suit",
    "valentine", "christmas", "halloween", "new year", "holiday",
    "cooking", "baking", "contest", "talent show", "beauty pageant",
    "flashback episode", "standalone", "side story", "bonus episode",
  ];

  const fanserviceKeywords = [
    "fan service", "fanservice", "ova", "bonus", "extra", "short",
    "chibi", "parody", "comedy special", "outtakes", "bloopers",
  ];

  // Check for filler
  if (fillerKeywords.some((kw) => name.includes(kw) || overview.includes(kw))) {
    // If it has high ratings and significant votes, it might still be essential
    if (episode.vote_average > 7.5 && episode.vote_count > 100) {
      return CLASSIFICATIONS.essential;
    }
    return CLASSIFICATIONS.filler;
  }

  // Check for fanservice
  if (fanserviceKeywords.some((kw) => name.includes(kw) || overview.includes(kw))) {
    return CLASSIFICATIONS.fanservice;
  }

  // Very low runtime suggests it's a short/special
  if (episode.runtime !== null && episode.runtime < 15) {
    return CLASSIFICATIONS.fanservice;
  }

  // Low vote count with standalone-sounding name
  if (
    episode.vote_count < 5 &&
    (name.includes("special") || name.includes("bonus") || name.includes("extra"))
  ) {
    return CLASSIFICATIONS.fanservice;
  }

  // Default: essential (canon)
  return CLASSIFICATIONS.essential;
}

export function getEpisodeClassification(type: EpisodeType): EpisodeClassification {
  return CLASSIFICATIONS[type];
}

export { CLASSIFICATIONS };
