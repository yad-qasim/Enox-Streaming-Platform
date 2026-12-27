import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Play, Star, Clock, Calendar, DollarSign, Building2, Film, User } from "lucide-react";

import { tmdb } from "@/lib/tmdb";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Carousel } from "@/components/carousel";
import { MediaCard } from "@/components/media-card";
import { FavoriteButton, WatchLaterButton } from "@/components/favorite-button";
import { AdLeaderboard, AdRectangle } from "@/components/ads";
import { formatRuntime, formatCurrency, formatDate, truncate } from "@/lib/utils";
import { isValidYouTubeKey, parseTmdbId } from "@/lib/validation";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  try {
    const movieId = parseTmdbId(id);
    if (!movieId) throw new Error("Invalid movie id");
    const movie = await tmdb.movies.details(movieId);
    return {
      title: movie.title,
      description: truncate(movie.overview, 160),
      openGraph: {
        title: `${movie.title} — Enox`,
        description: truncate(movie.overview, 160),
        images: movie.backdrop_path ? [tmdb.image.backdrop(movie.backdrop_path, "w1280")!] : [],
        type: "video.movie",
      },
      twitter: {
        card: "summary_large_image",
        images: movie.backdrop_path ? [tmdb.image.backdrop(movie.backdrop_path, "w1280")!] : [],
      },
    };
  } catch {
    return { title: "Movie Not Found" };
  }
}

export default async function MovieDetailPage({ params }: PageProps) {
  const { id } = await params;
  const movieId = parseTmdbId(id);
  if (!movieId) notFound();

  let movie;
  try {
    movie = await tmdb.movies.details(movieId);
  } catch {
    notFound();
  }

  const credits = (movie as never as { credits?: { cast: Array<{ id: number; name: string; character: string; profile_path: string | null; order: number }>; crew: Array<{ id: number; name: string; job: string; department: string; profile_path: string | null }> } }).credits;
  const videos = (movie as never as { videos?: { results: Array<{ key: string; name: string; site: string; type: string; official: boolean }> } }).videos;
  const recommendations = (movie as never as { recommendations?: { results: typeof movie[] } }).recommendations;
  const similar = (movie as never as { similar?: { results: typeof movie[] } }).similar;
  const reviews = (movie as never as { reviews?: { results: Array<{ id: string; author: string; content: string; rating: number | null; created_at: string; author_details: { avatar_path: string | null; rating: number | null } }> } }).reviews;

  const cast = credits?.cast?.slice(0, 20) ?? [];
  const director = credits?.crew?.find((c: { job: string }) => c.job === "Director");
  const writers = credits?.crew?.filter((c: { job: string }) => c.job === "Writer" || c.job === "Screenplay" || c.job === "Story").slice(0, 3) ?? [];
  const trailer = videos?.results?.find((v: { key: string; type: string; site: string }) => v.type === "Trailer" && v.site === "YouTube" && isValidYouTubeKey(v.key));
  const recs = recommendations?.results?.slice(0, 20) ?? [];
  const sim = similar?.results?.slice(0, 20) ?? [];
  const reviewList = reviews?.results?.slice(0, 5) ?? [];

  const backdrop = tmdb.image.backdrop(movie.backdrop_path, "original");
  const poster = tmdb.image.poster(movie.poster_path, "w500");

  return (
    <div className="min-h-screen">
      <div className="relative h-[60vh] min-h-[400px] w-full overflow-hidden">
        {backdrop && (
          <Image
            src={backdrop}
            alt={movie.title}
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-background/80 to-transparent" />
      </div>

      <div className="relative -mt-48 px-4 sm:px-6 lg:px-8 pb-12">
        <div className="flex flex-col sm:flex-row gap-6 max-w-6xl mx-auto">
          <div className="shrink-0 mx-auto sm:mx-0">
            <div className="relative w-40 h-60 sm:w-48 sm:h-72 rounded-2xl overflow-hidden shadow-2xl border border-border">
              {poster ? (
                <Image src={poster} alt={movie.title} fill sizes="200px" className="object-cover" />
              ) : (
                <div className="flex h-full items-center justify-center bg-muted">
                  <Film className="h-8 w-8 text-muted-foreground" />
                </div>
              )}
            </div>
          </div>

          <div className="flex-1 space-y-4">
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight">{movie.title}</h1>
            {movie.tagline && <p className="text-lg text-muted-foreground italic">{movie.tagline}</p>}

            <div className="flex flex-wrap items-center gap-4 text-sm">
              {movie.vote_average > 0 && (
                <span className="flex items-center gap-1 font-medium">
                  <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  {movie.vote_average.toFixed(1)}
                  <span className="text-muted-foreground">({movie.vote_count.toLocaleString()})</span>
                </span>
              )}
              {movie.runtime ? (
                <span className="flex items-center gap-1 text-muted-foreground">
                  <Clock className="h-4 w-4" /> {formatRuntime(movie.runtime)}
                </span>
              ) : null}
              {movie.release_date && (
                <span className="flex items-center gap-1 text-muted-foreground">
                  <Calendar className="h-4 w-4" /> {formatDate(movie.release_date)}
                </span>
              )}
              {movie.status && <Badge className="bg-secondary">{movie.status}</Badge>}
            </div>

            {movie.genres && movie.genres.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {movie.genres.map((genre) => (
                  <Link key={genre.id} href={`/movies?genre=${genre.id}`}>
                    <Badge className="bg-primary/10 text-primary hover:bg-primary/20 cursor-pointer">
                      {genre.name}
                    </Badge>
                  </Link>
                ))}
              </div>
            )}

            <p className="text-foreground/80 leading-relaxed max-w-3xl">{movie.overview}</p>

            <div className="flex items-center gap-3 pt-2">
              <Link href={`/watch/movie/${movie.id}`}>
                <Button size="lg" className="glow-red">
                  <Play className="h-5 w-5 fill-current" /> Watch Now
                </Button>
              </Link>
              <FavoriteButton
                tmdbId={movie.id}
                mediaType="movie"
                title={movie.title}
                posterPath={movie.poster_path}
                backdropPath={movie.backdrop_path}
              />
              <WatchLaterButton
                tmdbId={movie.id}
                mediaType="movie"
                title={movie.title}
                posterPath={movie.poster_path}
              />
            </div>
          </div>
        </div>

        <div className="max-w-6xl mx-auto mt-12 space-y-8">
          <AdRectangle />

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

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {movie.budget !== undefined && movie.budget > 0 && (
              <div className="glass rounded-xl p-4">
                <div className="flex items-center gap-2 text-muted-foreground text-sm mb-1">
                  <DollarSign className="h-4 w-4" /> Budget
                </div>
                <p className="font-semibold">{formatCurrency(movie.budget)}</p>
              </div>
            )}
            {movie.revenue !== undefined && movie.revenue > 0 && (
              <div className="glass rounded-xl p-4">
                <div className="flex items-center gap-2 text-muted-foreground text-sm mb-1">
                  <DollarSign className="h-4 w-4" /> Revenue
                </div>
                <p className="font-semibold">{formatCurrency(movie.revenue)}</p>
              </div>
            )}
            {director && (
              <div className="glass rounded-xl p-4">
                <div className="flex items-center gap-2 text-muted-foreground text-sm mb-1">
                  <User className="h-4 w-4" /> Director
                </div>
                <p className="font-semibold">{director.name}</p>
              </div>
            )}
            {writers.length > 0 && (
              <div className="glass rounded-xl p-4">
                <div className="flex items-center gap-2 text-muted-foreground text-sm mb-1">
                  <User className="h-4 w-4" /> Writers
                </div>
                <p className="font-semibold">{writers.map((w: { name: string }) => w.name).join(", ")}</p>
              </div>
            )}
          </div>

          {movie.production_companies && movie.production_companies.length > 0 && (
            <section>
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Building2 className="h-5 w-5" /> Production Companies
              </h2>
              <div className="flex flex-wrap gap-4">
                {movie.production_companies.map((company) => (
                  <div key={company.id} className="glass rounded-xl p-3 flex items-center gap-3">
                    {company.logo_path && (
                      <Image
                        src={tmdb.image.logo(company.logo_path, "w92")!}
                        alt={company.name}
                        width={40}
                        height={40}
                        className="rounded"
                      />
                    )}
                    <span className="text-sm font-medium">{company.name}</span>
                  </div>
                ))}
              </div>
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
                  mediaType="movie"
                  title={rec.title}
                  posterPath={rec.poster_path}
                  releaseDate={rec.release_date}
                  voteAverage={rec.vote_average}
                  overview={rec.overview}
                />
              ))}
            </Carousel>
          )}

          {sim.length > 0 && (
            <Carousel title="Similar Movies">
              {sim.map((s) => (
                <MediaCard
                  key={s.id}
                  id={s.id}
                  mediaType="movie"
                  title={s.title}
                  posterPath={s.poster_path}
                  releaseDate={s.release_date}
                  voteAverage={s.vote_average}
                  overview={s.overview}
                />
              ))}
            </Carousel>
          )}

          {reviewList.length > 0 && (
            <section>
              <h2 className="text-xl font-bold mb-4">Reviews</h2>
              <div className="space-y-4">
                {reviewList.map((review) => (
                  <div key={review.id} className="glass rounded-2xl p-5">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-sm font-semibold text-primary">
                          {review.author[0]?.toUpperCase()}
                        </div>
                        <div>
                          <p className="font-medium text-sm">{review.author}</p>
                          <p className="text-xs text-muted-foreground">{formatDate(review.created_at)}</p>
                        </div>
                      </div>
                      {review.rating && (
                        <div className="flex items-center gap-1">
                          <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                          <span className="font-medium">{review.rating}</span>
                        </div>
                      )}
                    </div>
                    <p className="text-sm text-foreground/70 line-clamp-4">{review.content}</p>
                  </div>
                ))}
              </div>
            </section>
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
            "@type": "Movie",
            name: movie.title,
            description: movie.overview,
            image: backdrop,
            datePublished: movie.release_date,
            director: director ? { "@type": "Person", name: director.name } : undefined,
            aggregateRating: movie.vote_average > 0 ? {
              "@type": "AggregateRating",
              ratingValue: movie.vote_average,
              ratingCount: movie.vote_count,
            } : undefined,
            genre: movie.genres?.map((g) => g.name).join(", "),
          }).replace(/</g, "\u003c"),
        }}
      />
    </div>
  );
}
