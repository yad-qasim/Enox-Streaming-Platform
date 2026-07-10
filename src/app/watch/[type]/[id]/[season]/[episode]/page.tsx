import { notFound } from "next/navigation";
import Link from "next/link";
import { tmdb, tmdbImage, type TMDBEpisode } from "@/lib/tmdb";
import { VideoPlayer } from "@/components/video-player";
import { Carousel } from "@/components/carousel";
import { getPlayerSources } from "@/server/player/provider";
import { playerConfig } from "@/lib/env";
import { ChevronLeft } from "lucide-react";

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
          <Carousel title={`Season ${seasonNum} Episodes`}>
            {episodes.map((ep) => {
              const isCurrent = ep.episode_number === episodeNum;
              const still = tmdbImage.still(ep.still_path, "w300");
              return (
                <Link
                  key={ep.id}
                  href={`/watch/tv/${tmdbId}/${seasonNum}/${ep.episode_number}`}
                  className={`w-[200px] sm:w-[220px] shrink-0 group`}
                >
                  <div className={`relative aspect-video rounded-xl overflow-hidden border transition-all ${isCurrent ? "border-primary ring-2 ring-primary/30" : "border-border group-hover:border-primary/40"}`}>
                    {still ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={still} alt={ep.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="flex h-full items-center justify-center bg-muted">
                        <span className="text-3xl text-muted-foreground">E{ep.episode_number}</span>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                    <div className="absolute bottom-2 left-2 right-2">
                      <span className="text-xs font-bold text-white">Episode {ep.episode_number}</span>
                    </div>
                    {isCurrent && (
                      <div className="absolute top-2 right-2 bg-primary text-primary-foreground text-xs font-bold px-2 py-0.5 rounded-full">
                        Now Playing
                      </div>
                    )}
                  </div>
                  <p className="text-sm font-medium line-clamp-1 mt-2 group-hover:text-primary transition-colors">{ep.name}</p>
                  {ep.air_date && (
                    <p className="text-xs text-muted-foreground mt-0.5">{ep.air_date}</p>
                  )}
                </Link>
              );
            })}
          </Carousel>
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
