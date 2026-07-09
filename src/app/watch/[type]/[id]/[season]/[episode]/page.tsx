import { notFound } from "next/navigation";
import { tmdb, tmdbImage } from "@/lib/tmdb";
import { VideoPlayer } from "@/components/video-player";
import { getPlayerSources } from "@/server/player/provider";
import { playerConfig } from "@/lib/env";
import { ShieldCheck } from "lucide-react";

interface PageProps {
  params: Promise<{ id: string; season: string; episode: string }>;
}

export default async function WatchTVEpisodePage({ params }: PageProps) {
  const { id, season, episode } = await params;
  const tmdbId = Number(id);
  const seasonNum = Number(season);
  const episodeNum = Number(episode);

  let title = "TV Show";
  let backdropPath: string | null = null;
  try {
    const show = await tmdb.tv.details(tmdbId);
    title = show.name;
    backdropPath = show.backdrop_path;
  } catch {
    notFound();
  }

  const hasPrev = episodeNum > 1;
  const hasNext = true;

  return (
    <div className="min-h-screen px-4 sm:px-6 lg:px-8 py-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <VideoPlayer
          mediaType="tv"
          tmdbId={tmdbId}
          title={title}
          season={seasonNum}
          episode={episodeNum}
          hasPrev={hasPrev}
          hasNext={hasNext}
          sources={getPlayerSources({ mediaType: "tv", tmdbId, season: seasonNum, episode: episodeNum })}
          subtitleLanguage={playerConfig.subtitleLanguage}
          posterUrl={backdropPath ? tmdbImage.backdrop(backdropPath, "original") ?? undefined : undefined}
          prevHref={hasPrev ? `/watch/tv/${tmdbId}/${seasonNum}/${episodeNum - 1}` : undefined}
          nextHref={hasNext ? `/watch/tv/${tmdbId}/${seasonNum}/${episodeNum + 1}` : undefined}
        />

        <div className="flex items-center gap-3 rounded-xl border border-amber-500/20 bg-amber-500/5 px-4 py-3">
          <ShieldCheck className="h-5 w-5 text-amber-500 shrink-0" />
          <p className="text-sm text-muted-foreground">
            For the best experience, install{" "}
            <a
              href="https://ublockorigin.com"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-amber-500 hover:text-amber-400 underline underline-offset-2"
            >
              uBlock Origin
            </a>{" "}
            to block pop-up ads from video servers. If a server doesn't play, try another from the server selector in the top-right.
          </p>
        </div>

        <div>
          <h1 className="text-2xl font-bold">{title}</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Season {seasonNum} • Episode {episodeNum}
          </p>
        </div>
      </div>
    </div>
  );
}
