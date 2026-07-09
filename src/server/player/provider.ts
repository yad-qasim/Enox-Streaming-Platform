import { playerConfig } from "@/lib/env";
import type { MediaType } from "@/lib/tmdb";

export interface PlayerSource {
  name: string;
  url: string;
  quality: string;
}

export interface PlayerProvider {
  name: string;
  buildUrl(params: PlayerParams): string;
  getSources(params: PlayerParams): PlayerSource[];
}

export interface PlayerParams {
  mediaType: MediaType;
  tmdbId: number;
  season?: number;
  episode?: number;
  language?: string;
}

function vidsrcUrl(params: PlayerParams): string {
  const { mediaType, tmdbId, season, episode } = params;
  if (mediaType === "movie") {
    return `https://vidsrc.to/embed/movie/${tmdbId}`;
  }
  return `https://vidsrc.to/embed/tv/${tmdbId}/${season ?? 1}/${episode ?? 1}`;
}

function vidsrcXyzUrl(params: PlayerParams): string {
  const { mediaType, tmdbId, season, episode } = params;
  if (mediaType === "movie") {
    return `https://vidsrc.xyz/embed/movie/${tmdbId}`;
  }
  return `https://vidsrc.xyz/embed/tv/${tmdbId}/${season ?? 1}/${episode ?? 1}`;
}

function vidsrcInUrl(params: PlayerParams): string {
  const { mediaType, tmdbId, season, episode } = params;
  if (mediaType === "movie") {
    return `https://vidsrc.in/embed/movie/${tmdbId}`;
  }
  return `https://vidsrc.in/embed/tv/${tmdbId}/${season ?? 1}/${episode ?? 1}`;
}

function vidsrcNetUrl(params: PlayerParams): string {
  const { mediaType, tmdbId, season, episode } = params;
  if (mediaType === "movie") {
    return `https://vidsrc.net/embed/movie/${tmdbId}`;
  }
  return `https://vidsrc.net/embed/tv/${tmdbId}/${season ?? 1}/${episode ?? 1}`;
}

function twoEmbedUrl(params: PlayerParams): string {
  const { mediaType, tmdbId, season, episode } = params;
  if (mediaType === "movie") {
    return `https://www.2embed.cc/embed/${tmdbId}`;
  }
  return `https://www.2embed.cc/embedtv/${tmdbId}&s=${season ?? 1}&e=${episode ?? 1}`;
}

function superEmbedUrl(params: PlayerParams): string {
  const { mediaType, tmdbId, season, episode } = params;
  if (mediaType === "movie") {
    return `https://multiembed.mov/?video_id=${tmdbId}&tmdb=1`;
  }
  return `https://multiembed.mov/?video_id=${tmdbId}&tmdb=1&s=${season ?? 1}&e=${episode ?? 1}`;
}

function vidsrcProUrl(params: PlayerParams): string {
  const { mediaType, tmdbId, season, episode } = params;
  if (mediaType === "movie") {
    return `https://vidsrc.pro/embed/movie/${tmdbId}`;
  }
  return `https://vidsrc.pro/embed/tv/${tmdbId}/${season ?? 1}/${episode ?? 1}`;
}

export const defaultProvider: PlayerProvider = {
  name: "primary",

  buildUrl(params: PlayerParams): string {
    return vidsrcUrl(params);
  },

  getSources(params: PlayerParams): PlayerSource[] {
    return [
      { name: "VidSrc.to", url: vidsrcUrl(params), quality: "Auto" },
      { name: "VidSrc.xyz", url: vidsrcXyzUrl(params), quality: "Auto" },
      { name: "VidSrc.in", url: vidsrcInUrl(params), quality: "Auto" },
      { name: "VidSrc.net", url: vidsrcNetUrl(params), quality: "Auto" },
      { name: "VidSrc.pro", url: vidsrcProUrl(params), quality: "Auto" },
      { name: "2Embed", url: twoEmbedUrl(params), quality: "Auto" },
      { name: "MultiEmbed", url: superEmbedUrl(params), quality: "Auto" },
    ];
  },
};

export function getPlayerProvider(): PlayerProvider {
  return defaultProvider;
}

export function getPlayerUrl(params: PlayerParams): string {
  return getPlayerProvider().buildUrl(params);
}

export function getPlayerSources(params: PlayerParams): PlayerSource[] {
  return getPlayerProvider().getSources(params);
}

export function getSubtitleLanguage(): string {
  return playerConfig.subtitleLanguage;
}

export { playerConfig };
