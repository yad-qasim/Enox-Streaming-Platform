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

function multiEmbedUrl(params: PlayerParams): string {
  const { mediaType, tmdbId, season, episode } = params;
  if (mediaType === "movie") {
    return `https://multiembed.mov/?video_id=${tmdbId}&tmdb=1`;
  }
  return `https://multiembed.mov/?video_id=${tmdbId}&tmdb=1&s=${season ?? 1}&e=${episode ?? 1}`;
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

function vidsrcProUrl(params: PlayerParams): string {
  const { mediaType, tmdbId, season, episode } = params;
  if (mediaType === "movie") {
    return `https://vidsrc.pro/embed/movie/${tmdbId}`;
  }
  return `https://vidsrc.pro/embed/tv/${tmdbId}/${season ?? 1}/${episode ?? 1}`;
}

function vidsrcPmUrl(params: PlayerParams): string {
  const { mediaType, tmdbId, season, episode } = params;
  if (mediaType === "movie") {
    return `https://vidsrc.pm/embed/movie/${tmdbId}`;
  }
  return `https://vidsrc.pm/embed/tv/${tmdbId}/${season ?? 1}/${episode ?? 1}`;
}

function vidsrcCcUrl(params: PlayerParams): string {
  const { mediaType, tmdbId, season, episode } = params;
  if (mediaType === "movie") {
    return `https://vidsrc.cc/vsrc/embed/movie/${tmdbId}`;
  }
  return `https://vidsrc.cc/vsrc/embed/tv/${tmdbId}/${season ?? 1}/${episode ?? 1}`;
}

function twoEmbedUrl(params: PlayerParams): string {
  const { mediaType, tmdbId, season, episode } = params;
  if (mediaType === "movie") {
    return `https://www.2embed.cc/embed/${tmdbId}`;
  }
  return `https://www.2embed.cc/embedtv/${tmdbId}&s=${season ?? 1}&e=${episode ?? 1}`;
}

function twoEmbedSkinUrl(params: PlayerParams): string {
  const { mediaType, tmdbId, season, episode } = params;
  if (mediaType === "movie") {
    return `https://www.2embed.skin/embed/${tmdbId}`;
  }
  return `https://www.2embed.skin/embedtv/${tmdbId}&s=${season ?? 1}&e=${episode ?? 1}`;
}

function autoEmbedUrl(params: PlayerParams): string {
  const { mediaType, tmdbId, season, episode } = params;
  if (mediaType === "movie") {
    return `https://autoembed.co/movie/tmdb/${tmdbId}`;
  }
  return `https://autoembed.co/tv/tmdb/${tmdbId}-${season ?? 1}-${episode ?? 1}`;
}

function vidLinkUrl(params: PlayerParams): string {
  const { mediaType, tmdbId, season, episode } = params;
  if (mediaType === "movie") {
    return `https://vidlink.pro/movie/${tmdbId}`;
  }
  return `https://vidlink.pro/tv/${tmdbId}/${season ?? 1}/${episode ?? 1}`;
}

function vidFastUrl(params: PlayerParams): string {
  const { mediaType, tmdbId, season, episode } = params;
  if (mediaType === "movie") {
    return `https://vidfast.pro/movie/${tmdbId}`;
  }
  return `https://vidfast.pro/tv/${tmdbId}/${season ?? 1}/${episode ?? 1}`;
}

function smashyStreamUrl(params: PlayerParams): string {
  const { mediaType, tmdbId, season, episode } = params;
  if (mediaType === "movie") {
    return `https://embed.smashystream.com/playere.php?tmdb=${tmdbId}`;
  }
  return `https://embed.smashystream.com/playere.php?tmdb=${tmdbId}&s=${season ?? 1}&e=${episode ?? 1}`;
}

export const defaultProvider: PlayerProvider = {
  name: "primary",

  buildUrl(params: PlayerParams): string {
    return multiEmbedUrl(params);
  },

  getSources(params: PlayerParams): PlayerSource[] {
    return [
      { name: "MultiEmbed", url: multiEmbedUrl(params), quality: "Auto" },
      { name: "VidSrc.to", url: vidsrcUrl(params), quality: "Auto" },
      { name: "VidSrc.xyz", url: vidsrcXyzUrl(params), quality: "Auto" },
      { name: "VidSrc.in", url: vidsrcInUrl(params), quality: "Auto" },
      { name: "VidSrc.net", url: vidsrcNetUrl(params), quality: "Auto" },
      { name: "VidSrc.pro", url: vidsrcProUrl(params), quality: "Auto" },
      { name: "VidSrc.pm", url: vidsrcPmUrl(params), quality: "Auto" },
      { name: "VidSrc.cc", url: vidsrcCcUrl(params), quality: "Auto" },
      { name: "2Embed", url: twoEmbedUrl(params), quality: "Auto" },
      { name: "2Embed.skin", url: twoEmbedSkinUrl(params), quality: "Auto" },
      { name: "AutoEmbed", url: autoEmbedUrl(params), quality: "Auto" },
      { name: "VidLink", url: vidLinkUrl(params), quality: "Auto" },
      { name: "VidFast", url: vidFastUrl(params), quality: "Auto" },
      { name: "SmashyStream", url: smashyStreamUrl(params), quality: "Auto" },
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
