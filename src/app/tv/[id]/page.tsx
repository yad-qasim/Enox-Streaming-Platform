import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Play, Star, Calendar, Tv, User, ChevronDown, Check } from "lucide-react";

import { tmdb, type TMDBSeason, type TMDBEpisode } from "@/lib/tmdb";
import { tvmaze } from "@/lib/tvmaze";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Carousel } from "@/components/carousel";
import { MediaCard } from "@/components/media-card";
import { FavoriteButton, WatchLaterButton } from "@/components/favorite-button";
import { SeasonEpisodes } from "@/components/season-episodes";
import { NextEpisodeBanner } from "@/components/next-episode-banner";
import { EpisodeHeatmap } from "@/components/episode-heatmap";
import { AdLeaderboard, AdRectangle } from "@/components/ads";
import { formatRuntime, formatDate, truncate } from "@/lib/utils";
import { isValidYouTubeKey, parseTmdbId } from "@/lib/validation";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  try {
    const tvId = parseTmdbId(id);
    if (!tvId) throw new Error("Invalid TV id");
    const tv = await tmdb.tv.details(tvId);
    return {
      title: tv.name,
      description: truncate(tv.overview, 160),
      openGraph: {
        title: `${tv.name} — Enox`,
        description: truncate(tv.overview, 160),
        images: tv.backdrop_path ? [tmdb.image.backdrop(tv.backdrop_path, "w1280")!] : [],
        type: "video.tv_show",
      },
      twitter: {
        card: "summary_large_image",
        images: tv.backdrop_path ? [tmdb.image.backdrop(tv.backdrop_path, "w1280")!] : [],
      },
    };
  } catch {
    return { title: "TV Show Not Found" };
  }
}

export default async function TVDetailPage({ params }: PageProps) {
  const { id } = await params;
  const tvId = parseTmdbId(id);
  if (!tvId) notFound();

  let show;
  try {
    show = await tmdb.tv.details(tvId);
  } catch {
    notFound();
  }

  // Find next unaired episode — try TVMaze first for exact airtime, fall back to TMDB
  let nextEpisode: { season_number: number; episode_number: number; air_date: string; airstamp?: string | null; airtime?: string | null; name: string; overview: string; still_path: string | null; network?: string | null; networkCountry?: string | null } | null = null;

  // Try TVMaze via IMDB ID for exact airtime (airstamp has exact UTC timestamp)
  const imdbId = show.external_ids?.imdb_id;
  if (imdbId) {
    try {
      const tvmazeResult = await tvmaze.getNextEpisode(imdbId);
      if (tvmazeResult) {
        const { episode: ep, show: tvmazeShow } = tvmazeResult;
        nextEpisode = {
          season_number: ep.season,
          episode_number: ep.number,
          air_date: ep.airdate,
          airstamp: ep.airstamp,
          airtime: ep.airtime,
          name: ep.name,
          overview: ep.summary?.replace(/<[^>]*>/g, "") || "",
          still_path: null,
          network: tvmazeShow.network?.name || tvmazeShow.webChannel?.name || null,
          networkCountry: tvmazeShow.network?.country?.code || tvmazeShow.webChannel?.country?.code || null,
        };
      }
    } catch {}
  }

  // Fallback to TMDB air_date (date only, no exact time)
  if (!nextEpisode) {
    const validSeasons = (show.seasons ?? []).filter((s) => s.season_number > 0).sort((a, b) => b.season_number - a.season_number);
    const now = new Date();
    for (const season of validSeasons) {
      try {
        const seasonData = await tmdb.tv.season(tvId, season.season_number);
        const episodes = seasonData.episodes ?? [];
        const upcoming = episodes
          .filter((ep) => ep.air_date && new Date(ep.air_date + "T00:00:00") >= now)
          .sort((a, b) => new Date(a.air_date!).getTime() - new Date(b.air_date!).getTime());
        if (upcoming.length > 0) {
          const next = upcoming[0];
          nextEpisode = {
            season_number: next.season_number,
            episode_number: next.episode_number,
            air_date: next.air_date!,
            airstamp: null,
            airtime: null,
            name: next.name,
            overview: next.overview,
            still_path: next.still_path,
            network: null,
            networkCountry: null,
          };
          break;
        }
      } catch {}
    }
  }

  const credits = (show as never as { credits?: { cast: Array<{ id: number; name: string; character: string; profile_path: string | null; order: number }> } }).credits;
  const videos = (show as never as { videos?: { results: Array<{ key: string; name: string; site: string; type: string; official: boolean }> } }).videos;
  const recommendations = (show as never as { recommendations?: { results: typeof show[] } }).recommendations;
  const similar = (show as never as { similar?: { results: typeof show[] } }).similar;

  const cast = credits?.cast?.slice(0, 20) ?? [];
  const trailer = videos?.results?.find((v: { key: string; type: string; site: string }) => v.type === "Trailer" && v.site === "YouTube" && isValidYouTubeKey(v.key));
  const recs = recommendations?.results?.slice(0, 20) ?? [];
  const sim = similar?.results?.slice(0, 20) ?? [];
  const seasons = show.seasons?.filter((s) => s.season_number > 0) ?? [];

  const backdrop = tmdb.image.backdrop(show.backdrop_path, "original");
  const poster = tmdb.image.poster(show.poster_path, "w500");

  return (
    <div className="min-h-screen">
      <div className="relative h-[60vh] min-h-[400px] w-full overflow-hidden">
        {backdrop && (
          <Image src={backdrop} alt={show.name} fill priority sizes="100vw" className="object-cover" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-background/80 to-transparent" />
      </div>

      <div className="relative -mt-48 px-4 sm:px-6 lg:px-8 pb-12">
        <div className="flex flex-col sm:flex-row gap-6 max-w-6xl mx-auto">
          <div className="shrink-0 mx-auto sm:mx-0">
            <div className="relative w-40 h-60 sm:w-48 sm:h-72 rounded-2xl overflow-hidden shadow-2xl border border-border">
              {poster ? (
                <Image src={poster} alt={show.name} fill sizes="200px" className="object-cover" />
              ) : (
                <div className="flex h-full items-center justify-center bg-muted">
                  <Tv className="h-8 w-8 text-muted-foreground" />
                </div>
              )}
            </div>
          </div>

          <div className="flex-1 space-y-4">
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight">{show.name}</h1>
            {show.tagline && <p className="text-lg text-muted-foreground italic">{show.tagline}</p>}

            <div className="flex flex-wrap items-center gap-4 text-sm">
              {show.vote_average > 0 && (
                <span className="flex items-center gap-1 font-medium">
                  <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  {show.vote_average.toFixed(1)}
                  <span className="text-muted-foreground">({show.vote_count.toLocaleString()})</span>
                </span>
              )}
              {show.first_air_date && (
                <span className="flex items-center gap-1 text-muted-foreground">
                  <Calendar className="h-4 w-4" /> {formatDate(show.first_air_date)}
                </span>
              )}
              {show.episode_run_time?.[0] && (
                <span className="text-muted-foreground">{formatRuntime(show.episode_run_time[0])}/ep</span>
              )}
              {show.number_of_seasons && (
                <span className="text-muted-foreground">{show.number_of_seasons} seasons</span>
              )}
              {show.status && <Badge className="bg-secondary">{show.status}</Badge>}
            </div>

            {show.genres && show.genres.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {show.genres.map((genre) => (
                  <Link key={genre.id} href={`/tv?genre=${genre.id}`}>
                    <Badge className="bg-primary/10 text-primary hover:bg-primary/20 cursor-pointer">
                      {genre.name}
                    </Badge>
                  </Link>
                ))}
              </div>
            )}

            <p className="text-foreground/80 leading-relaxed max-w-3xl">{show.overview}</p>

            {show.networks && show.networks.length > 0 && (
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <Tv className="h-4 w-4" />
                {show.networks.map((n) => n.name).join(", ")}
              </div>
            )}

            <div className="flex items-center gap-3 pt-2">
              <Link href={`/watch/tv/${show.id}/1/1`}>
                <Button size="lg" className="glow-red">
                  <Play className="h-5 w-5 fill-current" /> Watch Now
                </Button>
              </Link>
              <FavoriteButton
                tmdbId={show.id}
                mediaType="tv"
                title={show.name}
                posterPath={show.poster_path}
                backdropPath={show.backdrop_path}
              />
              <WatchLaterButton
                tmdbId={show.id}
                mediaType="tv"
                title={show.name}
                posterPath={show.poster_path}
              />
            </div>
          </div>
        </div>

        <div className="max-w-6xl mx-auto mt-12 space-y-8">
          <AdRectangle />

          {nextEpisode && (
            <NextEpisodeBanner
              tvId={tvId}
              showName={show.name}
              nextEpisode={nextEpisode}
              posterUrl={poster}
            />
          )}

          {trailer && (
            <section>
              <h2 className="text-xl font-bold mb-4">Trailer</h2>
              <div className="relative aspect-video rounded-2xl overflow-hidden bg-black">
                <iframe
                  src={`https://www.youtube.com/embed/${trailer.key}`}
                  title={trailer.name}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="absolute inset-0 w-full h-full"
                />
              </div>
            </section>
          )}

          {seasons.length > 0 && (
            <section>
              <h2 className="text-xl font-bold mb-4">Seasons</h2>
              <SeasonEpisodes tvId={tvId} seasons={seasons} />
            </section>
          )}

          {seasons.length > 0 && (
            <section>
              <h2 className="text-xl font-bold mb-4">Episode Map</h2>
              <EpisodeHeatmap tvId={tvId} seasons={seasons} />
            </section>
          )}

          {cast.length > 0 && (
            <section>
              <h2 className="text-xl font-bold mb-4">Cast</h2>
              <div className="flex gap-4 overflow-x-auto hide-scrollbar pb-2">
                {cast.map((member) => (
                  <Link key={member.id} href={`/person/${member.id}`} className="w-28 shrink-0 text-center group">
                    <div className="relative w-28 h-28 rounded-full overflow-hidden bg-muted mb-2 ring-2 ring-transparent group-hover:ring-primary/50 transition-all">
                      {member.profile_path ? (
                        <Image
                          src={tmdb.image.profile(member.profile_path, "w185")!}
                          alt={member.name}
                          fill
                          sizes="112px"
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center">
                          <User className="h-8 w-8 text-muted-foreground" />
                        </div>
                      )}
                    </div>
                    <p className="text-sm font-medium line-clamp-1 group-hover:text-primary transition-colors">{member.name}</p>
                    <p className="text-xs text-muted-foreground line-clamp-1">{member.character}</p>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {recs.length > 0 && (
            <Carousel title="Recommendations">
              {recs.map((rec) => (
                <MediaCard
                  key={rec.id}
                  id={rec.id}
                  mediaType="tv"
                  title={rec.name}
                  posterPath={rec.poster_path}
                  releaseDate={rec.first_air_date}
                  voteAverage={rec.vote_average}
                  overview={rec.overview}
                />
              ))}
            </Carousel>
          )}

          {sim.length > 0 && (
            <Carousel title="Similar Shows">
              {sim.map((s) => (
                <MediaCard
                  key={s.id}
                  id={s.id}
                  mediaType="tv"
                  title={s.name}
                  posterPath={s.poster_path}
                  releaseDate={s.first_air_date}
                  voteAverage={s.vote_average}
                  overview={s.overview}
                />
              ))}
            </Carousel>
          )}
        </div>
      </div>

      <div className="px-4 sm:px-6 lg:px-8 pb-12">
        <AdLeaderboard />
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "TVSeries",
            name: show.name,
            description: show.overview,
            image: backdrop,
            datePublished: show.first_air_date,
            numberOfSeasons: show.number_of_seasons,
            aggregateRating: show.vote_average > 0 ? {
              "@type": "AggregateRating",
              ratingValue: show.vote_average,
              ratingCount: show.vote_count,
            } : undefined,
            genre: show.genres?.map((g) => g.name).join(", "),
          }).replace(/</g, "\u003c"),
        }}
      />
    </div>
  );
}
