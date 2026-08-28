"use client";

import { useState, useEffect } from "react";
import { Calendar, Play, ChevronRight, Tv, Globe } from "lucide-react";
import Link from "next/link";

interface NextEpisodeInfo {
  season_number: number;
  episode_number: number;
  air_date: string;
  airstamp?: string | null;
  airtime?: string | null;
  name: string;
  overview: string;
  still_path: string | null;
  network?: string | null;
  networkCountry?: string | null;
}

interface NextEpisodeBannerProps {
  tvId: number;
  showName: string;
  nextEpisode: NextEpisodeInfo | null;
  posterUrl?: string | null;
}

export function NextEpisodeBanner({ tvId, showName, nextEpisode, posterUrl }: NextEpisodeBannerProps) {
  const [tzLabel, setTzLabel] = useState<string>("");

  useEffect(() => {
    // Automatically detect the user's timezone from the browser
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    // Format a friendly label like "Iraq (AST)" or just the IANA name
    const offset = new Intl.DateTimeFormat(undefined, { timeZone: tz, timeZoneName: "shortOffset" })
      .formatToParts(new Date())
      .find((p) => p.type === "timeZoneName")?.value || "";
    setTzLabel(offset ? `${tz} (${offset})` : tz);
  }, []);

  if (!nextEpisode?.air_date) return null;

  // Use airstamp (exact UTC timestamp from TVMaze) if available, otherwise fall back to date
  const hasExactTime = !!nextEpisode.airstamp;
  const airDate = hasExactTime
    ? new Date(nextEpisode.airstamp!)
    : new Date(nextEpisode.air_date + "T00:00:00");

  const now = new Date();
  const diffMs = airDate.getTime() - now.getTime();
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  // Only show if the episode is in the future (or recently aired within 2h)
  if (diffDays < 0 && diffMs < -2 * 60 * 60 * 1000) return null;

  // No timeZone option = automatically uses the user's browser timezone
  const formatDateOptions: Intl.DateTimeFormatOptions = hasExactTime
    ? {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      }
    : {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
      };

  const formatted = new Intl.DateTimeFormat(undefined, formatDateOptions).format(airDate);

  let relative = "";
  let badgeClass = "";
  if (diffDays === 0) {
    relative = "Airing Today";
    badgeClass = "bg-green-500/20 text-green-400 border-green-500/40";
  } else if (diffDays === 1) {
    relative = "Tomorrow";
    badgeClass = "bg-amber-500/20 text-amber-400 border-amber-500/40";
  } else if (diffDays <= 7) {
    relative = `In ${diffDays} days`;
    badgeClass = "bg-primary/20 text-primary border-primary/40";
  } else {
    relative = `In ${diffDays} days`;
    badgeClass = "bg-secondary text-muted-foreground border-border";
  }

  // Countdown for episodes airing soon
  const hoursLeft = Math.floor(diffMs / (1000 * 60 * 60));
  let countdown = "";
  if (hasExactTime && diffMs > 0) {
    if (hoursLeft < 1) {
      const mins = Math.floor(diffMs / (1000 * 60));
      countdown = `in ${mins} min${mins !== 1 ? "s" : ""}`;
    } else if (hoursLeft < 24) {
      const h = hoursLeft;
      const m = Math.floor((diffMs - h * 60 * 60 * 1000) / (1000 * 60));
      countdown = `in ${h}h ${m}m`;
    }
  }

  return (
    <section className="rounded-2xl border border-primary/20 bg-gradient-to-r from-primary/10 via-primary/5 to-transparent p-4 sm:p-6 space-y-3">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2 flex-wrap">
          <Calendar className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-bold">Next Episode</h2>
          <span className={`text-xs font-bold px-2 py-0.5 rounded-full border ${badgeClass}`}>
            {relative}
          </span>
          {countdown && (
            <span className="text-xs font-bold text-primary animate-pulse">
              ⏱ {countdown}
            </span>
          )}
        </div>

        {tzLabel && (
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Globe className="h-3.5 w-3.5" />
            <span>{tzLabel}</span>
          </div>
        )}
      </div>

      <div className="flex items-start gap-4">
        {posterUrl && (
          <div className="hidden sm:block shrink-0">
            <div className="relative w-24 h-36 rounded-lg overflow-hidden border border-border">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={posterUrl} alt={showName} className="w-full h-full object-cover" />
            </div>
          </div>
        )}

        <div className="flex-1 space-y-1.5 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-bold text-primary">
              S{nextEpisode.season_number}E{nextEpisode.episode_number}
            </span>
            <span className="text-sm font-medium line-clamp-1">{nextEpisode.name}</span>
          </div>
          <p className="text-sm text-muted-foreground">
            {formatted}
          </p>
          {nextEpisode.network && (
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Tv className="h-3 w-3" />
              <span>{nextEpisode.network}</span>
            </div>
          )}
          {nextEpisode.overview && (
            <p className="text-xs text-muted-foreground/80 line-clamp-2">{nextEpisode.overview}</p>
          )}
          <Link
            href={`/watch/tv/${tvId}/${nextEpisode.season_number}/${nextEpisode.episode_number}`}
            className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:text-primary/80 transition-colors pt-1"
          >
            <Play className="h-3 w-3 fill-current" />
            Watch when available
            <ChevronRight className="h-3 w-3" />
          </Link>
        </div>
      </div>
    </section>
  );
}
