import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { tmdb, tmdbImage, type TMDBEpisode, type TMDBSeason } from "@/lib/tmdb";
import { VideoPlayer } from "@/components/video-player";
import { WatchEpisodeNavigator } from "@/components/watch-episode-navigator";
import { Carousel } from "@/components/carousel";
import { MediaCard } from "@/components/media-card";
import { EpisodeBadge } from "@/components/episode-badge";
import { getPlayerSources } from "@/server/player/provider";
import { playerConfig } from "@/lib/env";
import { parseTmdbId } from "@/lib/validation";
import { ChevronLeft } from "lucide-react";

interface PageProps {
  params: Promise<{ type: string; id: string; season?: string; episode?: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { type, id } = await params;
  const title = type === "tv" ? "Watch TV Show" : "Watch Movie";
  return {
    title: `${title} — Enox`,
    description: "Stream content on Enox",
  };
}

export default async function WatchPage({ params }: PageProps) {
  const { type, id, season, episode } = await params;
  const mediaType = type as "movie" | "tv";
  const tmdbId = parseTmdbId(id);
  const seasonNum = season ? Number(season) : undefined;
  const episodeNum = episode ? Number(episode) : undefined;

  if (
    (mediaType !== "movie" && mediaType !== "tv") ||
    !tmdbId ||
    (seasonNum !== undefined && (!Number.isInteger(seasonNum) || seasonNum < 1 || seasonNum > 1000)) ||
    (episodeNum !== undefined && (!Number.isInteger(episodeNum) || episodeNum < 1 || episodeNum > 10000))
  ) {
    notFound();
  }

  let title = "Unknown";
  let recommendations: React.ReactNode = null;
  let seasonEpisodes: React.ReactNode = null;
  let backdropPath: string | null = null;
  let movieRuntime: number | undefined;
  let tvSeasons: TMDBSeason[] | null = null;
  let episodeRuntime: number | undefined;

  try {
    if (mediaType === "movie") {
      const movie = await tmdb.movies.details(tmdbId);
      title = movie.title;
      backdropPath = movie.backdrop_path;
      movieRuntime = movie.runtime;
      const recs = (movie as never as { recommendations?: { results: typeof movie[] } }).recommendations;
      if (recs?.results?.length) {
        recommendations = (
          <Carousel title="Related Content">
            {recs.results.slice(0, 20).map((rec) => (
              <MediaCard
                key={rec.id}
                id={rec.id}
                mediaType="movie"
                title={rec.title}
                posterPath={rec.poster_path}
                releaseDate={rec.release_date}
                voteAverage={rec.vote_average}
              />
            ))}
          </Carousel>
        );
      }
    } else {
      const show = await tmdb.tv.details(tmdbId);
      title = show.name;
      backdropPath = show.backdrop_path;
      tvSeasons = show.seasons ?? [];

      if (seasonNum) {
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
                        <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between">
                          <span className="text-xs font-bold text-white">Episode {ep.episode_number}</span>
                          <EpisodeBadge episode={ep} />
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
          // Fall back to recommendations if season fetch fails
        }
      }

      const recs = (show as never as { recommendations?: { results: typeof show[] } }).recommendations;
      if (recs?.results?.length) {
        recommendations = (
          <Carousel title="Recommendations">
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
    }
  } catch {
    // Continue with minimal info
  }

  const hasPrev = mediaType === "tv" && episodeNum !== undefined && episodeNum > 1;
  const hasNext = mediaType === "tv" && episodeNum !== undefined;

  return (
    <div className="min-h-screen px-4 sm:px-6 lg:px-8 py-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <Link
          href={`/${mediaType}/${tmdbId}`}
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ChevronLeft className="h-4 w-4" /> Back to details
        </Link>

        <VideoPlayer
          mediaType={mediaType}
          tmdbId={tmdbId}
          title={title}
          season={seasonNum}
          episode={episodeNum}
          hasPrev={hasPrev}
          hasNext={hasNext}
          sources={getPlayerSources({ mediaType, tmdbId, season: seasonNum, episode: episodeNum })}
          subtitleLanguage={playerConfig.subtitleLanguage}
          posterUrl={backdropPath ? tmdbImage.backdrop(backdropPath, "original") ?? undefined : undefined}
          prevHref={hasPrev ? `/watch/tv/${tmdbId}/${seasonNum}/${episodeNum! - 1}` : undefined}
          nextHref={hasNext ? `/watch/tv/${tmdbId}/${seasonNum}/${(episodeNum ?? 1) + 1}` : undefined}
          episodeRuntime={mediaType === "movie" ? movieRuntime : episodeRuntime}
        />

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">{title}</h1>
            {mediaType === "tv" && seasonNum && episodeNum && (
              <p className="text-sm text-muted-foreground mt-1">
                Season {seasonNum} • Episode {episodeNum}
              </p>
            )}
          </div>
        </div>

        {seasonEpisodes}
        {mediaType === "tv" && tvSeasons && tvSeasons.length > 0 && seasonNum && episodeNum && (
          <WatchEpisodeNavigator
            tvId={tmdbId}
            seasons={tvSeasons}
            currentSeason={seasonNum}
            currentEpisode={episodeNum}
          />
        )}
        {recommendations}
      </div>
    </div>
  );
}
