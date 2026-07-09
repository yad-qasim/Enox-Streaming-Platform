import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { tmdb, tmdbImage } from "@/lib/tmdb";
import { VideoPlayer } from "@/components/video-player";
import { Carousel } from "@/components/carousel";
import { MediaCard } from "@/components/media-card";
import { getPlayerSources } from "@/server/player/provider";
import { playerConfig } from "@/lib/env";
import { ChevronLeft, ShieldCheck } from "lucide-react";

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

        {recommendations}
      </div>
    </div>
  );
}
