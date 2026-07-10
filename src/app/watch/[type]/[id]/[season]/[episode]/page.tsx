import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { tmdb, tmdbImage, type TMDBEpisode } from "@/lib/tmdb";
import { VideoPlayer } from "@/components/video-player";
import { getPlayerSources } from "@/server/player/provider";
import { playerConfig } from "@/lib/env";
import { ChevronLeft, Play, Check } from "lucide-react";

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
  let seasonEpisodes: React.ReactNode = null;

  try {
    const show = await tmdb.tv.details(tmdbId);
    title = show.name;
    backdropPath = show.backdrop_path;

    try {
      const seasonData = await tmdb.tv.season(tmdbId, seasonNum);
      const episodes: TMDBEpisode[] = seasonData.episodes || [];
      if (episodes.length > 0) {
        seasonEpisodes = (
          <section>
            <h2 className="text-xl font-bold mb-4">Season {seasonNum} Episodes</h2>
            <div className="space-y-3">
              {episodes.map((ep) => {
                const isCurrent = ep.episode_number === episodeNum;
                const still = tmdbImage.still(ep.still_path, "w300");
                return (
                  <Link
                    key={ep.id}
                    href={`/watch/tv/${tmdbId}/${seasonNum}/${ep.episode_number}`}
                    className={`flex gap-4 rounded-xl overflow-hidden border transition-all hover:bg-white/5 ${isCurrent ? "border-primary bg-primary/5" : "border-border"}`}
                  >
                    <div className="relative w-32 h-20 sm:w-40 sm:h-24 shrink-0 bg-muted">
                      {still ? (
                        <Image src={still} alt={ep.name} fill sizes="160px" className="object-cover" />
                      ) : (
                        <div className="flex h-full items-center justify-center">
                          <Play className="h-6 w-6 text-muted-foreground" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 py-2 pr-3 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold shrink-0">E{ep.episode_number}</span>
                        <p className="text-sm font-medium line-clamp-1">{ep.name}</p>
                        {isCurrent && <Check className="h-4 w-4 text-primary shrink-0" />}
                      </div>
                      {ep.overview && (
                        <p className="text-xs text-muted-foreground line-clamp-2 mt-1">{ep.overview}</p>
                      )}
                      {ep.air_date && (
                        <p className="text-xs text-muted-foreground mt-1">{ep.air_date}</p>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        );
      }
    } catch {
      // Continue without episode list
    }
  } catch {
    notFound();
  }

  const hasPrev = episodeNum > 1;
  const hasNext = true;

  return (
    <div className="min-h-screen px-4 sm:px-6 lg:px-8 py-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <Link
          href={`/tv/${tmdbId}`}
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ChevronLeft className="h-4 w-4" /> Back to details
        </Link>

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

        <div>
          <h1 className="text-2xl font-bold">{title}</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Season {seasonNum} • Episode {episodeNum}
          </p>
        </div>

        {seasonEpisodes}
      </div>
    </div>
  );
}
