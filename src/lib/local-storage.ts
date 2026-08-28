export interface LocalItem {
  tmdbId: number;
  mediaType: "movie" | "tv";
  title: string;
  posterPath: string | null;
  backdropPath?: string | null;
  addedAt: number;
}

const FAV_KEY = "enox:favorites";
const WATCH_LATER_KEY = "enox:watch-later";
const HISTORY_KEY = "enox:history";

function getItems(key: string): LocalItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveItems(key: string, items: LocalItem[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(key, JSON.stringify(items));
}

export function getLocalFavorites(): LocalItem[] {
  return getItems(FAV_KEY);
}

export function getLocalWatchLater(): LocalItem[] {
  return getItems(WATCH_LATER_KEY);
}

export function isLocalFavorite(tmdbId: number, mediaType: "movie" | "tv"): boolean {
  return getItems(FAV_KEY).some((i) => i.tmdbId === tmdbId && i.mediaType === mediaType);
}

export function isLocalWatchLater(tmdbId: number, mediaType: "movie" | "tv"): boolean {
  return getItems(WATCH_LATER_KEY).some((i) => i.tmdbId === tmdbId && i.mediaType === mediaType);
}

export function toggleLocalFavorite(item: Omit<LocalItem, "addedAt">): boolean {
  const items = getItems(FAV_KEY);
  const idx = items.findIndex((i) => i.tmdbId === item.tmdbId && i.mediaType === item.mediaType);
  if (idx >= 0) {
    items.splice(idx, 1);
    saveItems(FAV_KEY, items);
    return false;
  }
  items.unshift({ ...item, addedAt: Date.now() });
  saveItems(FAV_KEY, items);
  return true;
}

export function toggleLocalWatchLater(item: Omit<LocalItem, "addedAt">): boolean {
  const items = getItems(WATCH_LATER_KEY);
  const idx = items.findIndex((i) => i.tmdbId === item.tmdbId && i.mediaType === item.mediaType);
  if (idx >= 0) {
    items.splice(idx, 1);
    saveItems(WATCH_LATER_KEY, items);
    return false;
  }
  items.unshift({ ...item, addedAt: Date.now() });
  saveItems(WATCH_LATER_KEY, items);
  return true;
}

export function getLocalHistory(): LocalItem[] {
  return getItems(HISTORY_KEY);
}

export function addLocalHistory(item: Omit<LocalItem, "addedAt">) {
  const items = getItems(HISTORY_KEY);
  const idx = items.findIndex((i) => i.tmdbId === item.tmdbId && i.mediaType === item.mediaType);
  if (idx >= 0) {
    items.splice(idx, 1);
  }
  items.unshift({ ...item, addedAt: Date.now() });
  saveItems(HISTORY_KEY, items.slice(0, 50));
}

const CONTINUE_KEY = "enox:continue-watching";

export interface ContinueWatchingItem {
  tmdbId: number;
  mediaType: "movie" | "tv";
  title: string;
  posterPath: string | null;
  backdropPath: string | null;
  season: number | null;
  episode: number | null;
  watchedAt: number;
}

export function getLocalContinueWatching(): ContinueWatchingItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(CONTINUE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function addLocalContinueWatching(item: Omit<ContinueWatchingItem, "watchedAt">) {
  if (typeof window === "undefined") return;
  try {
    const raw = localStorage.getItem(CONTINUE_KEY);
    const items: ContinueWatchingItem[] = raw ? JSON.parse(raw) : [];
    const idx = items.findIndex(
      (i) => i.tmdbId === item.tmdbId && i.mediaType === item.mediaType && i.season === item.season && i.episode === item.episode
    );
    if (idx >= 0) items.splice(idx, 1);
    items.unshift({ ...item, watchedAt: Date.now() });
    saveItems(CONTINUE_KEY, items.slice(0, 20) as unknown as LocalItem[]);
  } catch {}
}
