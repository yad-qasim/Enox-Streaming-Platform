"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Calendar, Clock, ChevronDown, Search } from "lucide-react";
import { COUNTRIES } from "@/lib/tvmaze";

interface ScheduleEpisode {
  show: { id: number; name: string; image: string | null; network: string | null };
  episode: {
    season: number;
    number: number;
    name: string;
    airstamp: string;
    airdate: string;
    airtime: string;
    image: string | null;
    summary: string | null;
  };
}

interface UpcomingEpisodesProps {
  shows?: unknown;
}

export function UpcomingEpisodes(_props: UpcomingEpisodesProps) {
  const [country, setCountry] = useState<string>("US");
  const [episodes, setEpisodes] = useState<ScheduleEpisode[]>([]);
  const [loading, setLoading] = useState(true);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    // Try to detect country from browser timezone
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const tzToCountry: Record<string, string> = {
      "America/New_York": "US", "America/Chicago": "US", "America/Denver": "US", "America/Los_Angeles": "US",
      "America/Sao_Paulo": "BR", "Europe/London": "GB", "Europe/Paris": "FR", "Europe/Berlin": "DE",
      "Europe/Moscow": "RU", "Asia/Dubai": "AE", "Asia/Baghdad": "IQ", "Asia/Karachi": "PK",
      "Asia/Kolkata": "IN", "Asia/Bangkok": "TH", "Asia/Tokyo": "JP", "Asia/Seoul": "KR",
      "Australia/Sydney": "AU", "Pacific/Auckland": "NZ",
    };
    if (tzToCountry[tz]) setCountry(tzToCountry[tz]);
  }, []);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/schedule?country=${country}&days=7`)
      .then((r) => r.json())
      .then((data) => {
        setEpisodes(data.episodes ?? []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [country]);

  const formatAirTime = (airstamp: string) => {
    const date = new Date(airstamp);
    const now = new Date();
    const diffMs = date.getTime() - now.getTime();
    const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

    const formatted = new Intl.DateTimeFormat(undefined, {
      weekday: "short",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    }).format(date);

    let relative = "";
    if (diffDays === 0) relative = "Today";
    else if (diffDays === 1) relative = "Tomorrow";
    else relative = `in ${diffDays}d`;

    return { formatted, relative, diffDays };
  };

  const filteredEpisodes = searchQuery
    ? episodes.filter((e) =>
        e.show.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.episode.name.toLowerCase().includes(searchQuery.toLowerCase()))
    : episodes;

  const selectedCountry = COUNTRIES.find((c) => c.code === country);

  if (!loading && filteredEpisodes.length === 0) return null;

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <Calendar className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-bold">Upcoming Episodes</h2>
          <span className="text-xs text-muted-foreground">Next 7 days</span>
        </div>

        <div className="flex items-center gap-2">
          {/* Search filter */}
          <div className="relative">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Filter shows..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="rounded-lg border border-border bg-secondary pl-7 pr-3 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-ring w-32 sm:w-40"
            />
          </div>

          {/* Country selector */}
          <div className="relative">
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex items-center gap-1.5 rounded-lg border border-border bg-secondary px-2.5 py-1.5 text-sm font-medium hover:bg-secondary/80 transition-colors"
            >
              <span className="text-base leading-none">{selectedCountry?.flag || "🌍"}</span>
              <span className="hidden sm:inline">{selectedCountry?.name || country}</span>
              <span className="sm:hidden">{country}</span>
              <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
            </button>
            {dropdownOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setDropdownOpen(false)} />
                <div className="absolute right-0 mt-2 z-50 max-h-64 overflow-y-auto rounded-xl border border-border bg-popover shadow-xl p-1 min-w-[200px]">
                  {COUNTRIES.map((c) => (
                    <button
                      key={c.code}
                      onClick={() => {
                        setCountry(c.code);
                        setDropdownOpen(false);
                      }}
                      className={`w-full text-left px-3 py-1.5 rounded-lg text-sm transition-colors flex items-center gap-2 ${
                        c.code === country
                          ? "bg-primary/15 text-primary font-medium"
                          : "hover:bg-secondary text-foreground"
                      }`}
                    >
                      <span className="text-base leading-none">{c.flag}</span>
                      <span className="truncate">{c.name}</span>
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex gap-4 overflow-x-auto hide-scrollbar pb-2">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="w-[200px] sm:w-[240px] shrink-0 space-y-2">
              <div className="aspect-video rounded-xl skeleton" />
              <div className="h-4 w-3/4 rounded skeleton" />
              <div className="h-3 w-1/2 rounded skeleton" />
            </div>
          ))}
        </div>
      ) : (
        <div className="flex gap-4 overflow-x-auto hide-scrollbar pb-2">
          {filteredEpisodes.map((item, i) => {
            const { formatted, relative, diffDays } = formatAirTime(item.episode.airstamp);
            const img = item.episode.image || item.show.image;
            let badgeClass = "bg-secondary text-muted-foreground border-border";
            if (diffDays === 0) badgeClass = "bg-green-500/20 text-green-400 border-green-500/40";
            else if (diffDays === 1) badgeClass = "bg-amber-500/20 text-amber-400 border-amber-500/40";
            else if (diffDays <= 7) badgeClass = "bg-primary/20 text-primary border-primary/40";

            return (
              <Link
                key={`${item.show.id}-${item.episode.season}-${item.episode.number}-${i}`}
                href={`/tv/${item.show.id}`}
                className="w-[200px] sm:w-[240px] shrink-0 group"
              >
                <div className="relative aspect-video rounded-xl overflow-hidden border border-border group-hover:border-primary/40 transition-all">
                  {img ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={img} alt={item.show.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                  ) : (
                    <div className="flex h-full items-center justify-center bg-muted">
                      <Calendar className="h-8 w-8 text-muted-foreground" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                  <div className="absolute top-2 left-2">
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full border ${badgeClass}`}>
                      {relative}
                    </span>
                  </div>
                  <div className="absolute bottom-2 left-2 right-2">
                    <span className="text-xs font-bold text-white line-clamp-1">{item.show.name}</span>
                    <span className="text-[10px] text-white/70">
                      S{item.episode.season}E{item.episode.number}
                    </span>
                  </div>
                </div>
                <div className="mt-2 space-y-1">
                  <p className="text-sm font-medium line-clamp-1 group-hover:text-primary transition-colors">
                    {item.episode.name || "New Episode"}
                  </p>
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Clock className="h-3 w-3 shrink-0" />
                    <span className="truncate">{formatted}</span>
                  </div>
                  {item.show.network && (
                    <p className="text-[10px] text-muted-foreground/60 truncate">{item.show.network}</p>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}
