import { notFound } from "next/navigation";
import Link from "next/link";
import { tmdb, tmdbImage, type TMDBEpisode, type TMDBSeason } from "@/lib/tmdb";
import { VideoPlayer } from "@/components/video-player";
import { WatchEpisodeNavigator } from "@/components/watch-episode-navigator";
import { Carousel } from "@/components/carousel";
import { MediaCard } from "@/components/media-card";
import { getPlayerSources } from "@/server/player/provider";
import { playerConfig } from "@/lib/env";
import { parseTmdbId } from "@/lib/validation";
import { ChevronLeft } from "lucide-react";

interface PageProps {
  params: Promise<{ id: string; season: string; episode: string }>;
}

export default async function WatchTVEpisodePage({ params }: PageProps) {
  const { id, season, episode } = await params;
  const tmdbId = parseTmdbId(id);
  const seasonNum = Number(season);
  const episodeNum = Number(episode);

  if (
    !tmdbId ||
    !Number.isInteger(seasonNum) || seasonNum < 1 || seasonNum > 1000 ||
    !Number.isInteger(episodeNum) || episodeNum < 1 || episodeNum > 10000
  ) {
    notFound();
  }

  let title = "TV Show";
  let backdropPath: string | null = null;
  let episodeRuntime: number | undefined;
  let seasons: TMDBSeason[] | null = null;
  let recommendations: React.ReactNode = null;

  try {
    const show = await tmdb.tv.details(tmdbId);
    title = show.name;
    backdropPath = show.backdrop_path;
    seasons = show.seasons ?? [];

    let currentEpisodeRuntime: number | undefined;
    try {
      const seasonData = await tmdb.tv.season(tmdbId, seasonNum);
      const episodes: TMDBEpisode[] = seasonData.episodes || [];
      const currentEp = episodes.find((e) => e.episode_number === episodeNum);
      if (currentEp?.runtime) episodeRuntime = currentEp.runtime;
    } catch {}

    const recs = (show as never as { recommendations?: { results: typeof show[] } }).recommendations;
    if (recs?.results?.length) {
      recommendations = (
        <Carousel title="You Might Also Like">
          {recs.results.slice(0, 20).map((rec) => (
            <MediaCard
              key={rec.id}
              id={rec.id}
              mediaType="tv"
              title={rec.name}
              posterPath={rec.poster_path}
              releaseDate={rec.first_air_date}
              voteAverage={rec.vote_average}
            />
          ))}
        </Carousel>
      );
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
          episodeRuntime={episodeRuntime}
        />

        <div>
          <h1 className="text-2xl font-bold">{title}</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Season {seasonNum} • Episode {episodeNum}
          </p>
        </div>

        {seasons && Array.isArray(seasons) && seasons.length > 0 && (
          <WatchEpisodeNavigator
            tvId={tmdbId}
            seasons={seasons as never}
            currentSeason={seasonNum}
            currentEpisode={episodeNum}
          />
        )}

        {recommendations}
      </div>
    </div>
  );
}
