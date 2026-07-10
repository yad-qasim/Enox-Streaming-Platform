import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { tmdb, tmdbImage, type TMDBEpisode } from "@/lib/tmdb";
import { VideoPlayer } from "@/components/video-player";
import { Carousel } from "@/components/carousel";
import { MediaCard } from "@/components/media-card";
import { getPlayerSources } from "@/server/player/provider";
import { playerConfig } from "@/lib/env";
import { ChevronLeft, Play, Check } from "lucide-react";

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
  const tmdbId = Number(id);
  const seasonNum = season ? Number(season) : undefined;
  const episodeNum = episode ? Number(episode) : undefined;

  if (mediaType !== "movie" && mediaType !== "tv") {
    notFound();
  }

  let title = "Unknown";
  let recommendations: React.ReactNode = null;
  let seasonEpisodes: React.ReactNode = null;
  let backdropPath: string | null = null;

  try {
    if (mediaType === "movie") {
      const movie = await tmdb.movies.details(tmdbId);
      title = movie.title;
      backdropPath = movie.backdrop_path;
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

      if (seasonNum) {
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
        {recommendations}
      </div>
    </div>
  );
}
