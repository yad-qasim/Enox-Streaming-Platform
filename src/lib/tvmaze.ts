const TVMAZE_BASE = "https://api.tvmaze.com";

export interface TVMazeEpisode {
  id: number;
  name: string;
  season: number;
  number: number;
  airdate: string;
  airtime: string;
  airstamp: string; // ISO 8601 with timezone, e.g., "2024-01-15T21:00:00-05:00"
  runtime: number | null;
  image: { medium: string; original: string } | null;
  summary: string | null;
  _links?: {
    show?: { href: string };
  };
}

export interface TVMazeShow {
  id: number;
  name: string;
  type: string;
  language: string;
  status: string;
  runtime: number | null;
  schedule: {
    time: string;
    days: string[];
  };
  network: {
    id: number;
    name: string;
    country: {
      name: string;
      code: string;
      timezone: string;
    };
  } | null;
  webChannel: {
    id: number;
    name: string;
    country: {
      name: string;
      code: string;
      timezone: string;
    } | null;
  } | null;
  externals: {
    tvrage: number | null;
    thetvdb: number | null;
    imdb: string | null;
  };
  image: { medium: string; original: string } | null;
  summary: string | null;
}

export interface TVMazeScheduleItem {
  id: number;
  name: string;
  season: number;
  number: number;
  airdate: string;
  airtime: string;
  airstamp: string;
  runtime: number | null;
  image: { medium: string; original: string } | null;
  summary: string | null;
  show: TVMazeShow;
}

async function tvmazeFetch<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${TVMAZE_BASE}${path}`, {
      next: { revalidate: 3600 },
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export const tvmaze = {
  // Look up a show by IMDB ID (returns show with TVMaze ID)
  async lookupByImdb(imdbId: string): Promise<TVMazeShow | null> {
    return tvmazeFetch<TVMazeShow>(`/lookup/shows?imdb=${encodeURIComponent(imdbId)}`);
  },

  // Search shows by name
  async searchShows(query: string): Promise<{ score: number; show: TVMazeShow }[] | null> {
    return tvmazeFetch(`/search/shows?q=${encodeURIComponent(query)}`);
  },

  // Get all episodes for a show (includes airstamp with exact time)
  async getEpisodes(showId: number): Promise<TVMazeEpisode[] | null> {
    return tvmazeFetch<TVMazeEpisode[]>(`/shows/${showId}/episodes`);
  },

  // Get schedule for a specific country and date
  async getSchedule(country: string, date: string): Promise<TVMazeScheduleItem[] | null> {
    return tvmazeFetch<TVMazeScheduleItem[]>(`/schedule?country=${encodeURIComponent(country)}&date=${encodeURIComponent(date)}`);
  },

  // Get web/streaming schedule for a specific country and date
  async getWebSchedule(country: string, date: string): Promise<TVMazeScheduleItem[] | null> {
    return tvmazeFetch<TVMazeScheduleItem[]>(`/schedule/web?country=${encodeURIComponent(country)}&date=${encodeURIComponent(date)}`);
  },

  // Find the next unaired episode for a show using IMDB ID
  async getNextEpisode(imdbId: string): Promise<{ episode: TVMazeEpisode; show: TVMazeShow } | null> {
    const show = await this.lookupByImdb(imdbId);
    if (!show) return null;

    const episodes = await this.getEpisodes(show.id);
    if (!episodes) return null;

    const now = new Date();
    const upcoming = episodes
      .filter((ep) => ep.airstamp && new Date(ep.airstamp) > now)
      .sort((a, b) => new Date(a.airstamp).getTime() - new Date(b.airstamp).getTime());

    if (upcoming.length === 0) return null;
    return { episode: upcoming[0], show };
  },
};

export const COUNTRIES: { code: string; name: string; flag: string }[] = [
  { code: "US", name: "United States", flag: "🇺🇸" },
  { code: "GB", name: "United Kingdom", flag: "🇬🇧" },
  { code: "CA", name: "Canada", flag: "🇨🇦" },
  { code: "AU", name: "Australia", flag: "🇦🇺" },
  { code: "IE", name: "Ireland", flag: "🇮🇪" },
  { code: "DE", name: "Germany", flag: "🇩🇪" },
  { code: "FR", name: "France", flag: "🇫🇷" },
  { code: "IT", name: "Italy", flag: "🇮🇹" },
  { code: "ES", name: "Spain", flag: "🇪🇸" },
  { code: "NL", name: "Netherlands", flag: "🇳🇱" },
  { code: "SE", name: "Sweden", flag: "🇸🇪" },
  { code: "NO", name: "Norway", flag: "🇳🇴" },
  { code: "DK", name: "Denmark", flag: "🇩🇰" },
  { code: "FI", name: "Finland", flag: "🇫🇮" },
  { code: "PL", name: "Poland", flag: "🇵🇱" },
  { code: "RU", name: "Russia", flag: "🇷🇺" },
  { code: "TR", name: "Turkey", flag: "🇹🇷" },
  { code: "AE", name: "UAE", flag: "🇦🇪" },
  { code: "SA", name: "Saudi Arabia", flag: "🇸🇦" },
  { code: "IQ", name: "Iraq", flag: "🇮🇶" },
  { code: "EG", name: "Egypt", flag: "🇪🇬" },
  { code: "IN", name: "India", flag: "🇮🇳" },
  { code: "PK", name: "Pakistan", flag: "🇵🇰" },
  { code: "JP", name: "Japan", flag: "🇯🇵" },
  { code: "KR", name: "South Korea", flag: "🇰🇷" },
  { code: "CN", name: "China", flag: "🇨🇳" },
  { code: "TH", name: "Thailand", flag: "🇹🇭" },
  { code: "PH", name: "Philippines", flag: "🇵🇭" },
  { code: "MY", name: "Malaysia", flag: "🇲🇾" },
  { code: "SG", name: "Singapore", flag: "🇸🇬" },
  { code: "ID", name: "Indonesia", flag: "🇮🇩" },
  { code: "BR", name: "Brazil", flag: "🇧🇷" },
  { code: "MX", name: "Mexico", flag: "🇲🇽" },
  { code: "AR", name: "Argentina", flag: "🇦🇷" },
  { code: "CO", name: "Colombia", flag: "🇨🇴" },
  { code: "ZA", name: "South Africa", flag: "🇿🇦" },
  { code: "NZ", name: "New Zealand", flag: "🇳🇿" },
  { code: "PT", name: "Portugal", flag: "🇵🇹" },
  { code: "GR", name: "Greece", flag: "🇬🇷" },
  { code: "CZ", name: "Czech Republic", flag: "🇨🇿" },
  { code: "HU", name: "Hungary", flag: "🇭🇺" },
  { code: "RO", name: "Romania", flag: "🇷🇴" },
  { code: "UA", name: "Ukraine", flag: "🇺🇦" },
  { code: "IL", name: "Israel", flag: "🇮🇱" },
  { code: "IR", name: "Iran", flag: "🇮🇷" },
  { code: "JO", name: "Jordan", flag: "🇯🇴" },
  { code: "LB", name: "Lebanon", flag: "🇱🇧" },
  { code: "KW", name: "Kuwait", flag: "🇰🇼" },
  { code: "QA", name: "Qatar", flag: "🇶🇦" },
  { code: "BH", name: "Bahrain", flag: "🇧🇭" },
  { code: "OM", name: "Oman", flag: "🇴🇲" },
];
