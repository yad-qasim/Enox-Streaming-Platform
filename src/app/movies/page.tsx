import { tmdb } from "@/lib/tmdb";
import { Carousel } from "@/components/carousel";
import { MediaCard } from "@/components/media-card";
import { InfiniteGrid } from "@/components/infinite-grid";
import { AdLeaderboard, AdRectangle, AdsterraNative } from "@/components/ads";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Movies",
  description: "Browse and watch popular, top-rated, and upcoming movies on Enox.",
};

export default async function MoviesPage() {
  const [popular, topRated, upcoming, nowPlaying, trending, moreMovies] = await Promise.all([
    tmdb.movies.popular(),
    tmdb.movies.topRated(),
    tmdb.movies.upcoming(),
    tmdb.movies.nowPlaying(),
    tmdb.trending.movies("week"),
    tmdb.movies.popular(2),
  ]);

  return (
    <div className="space-y-8 py-6 pb-12">
      <div className="px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-black tracking-tight">Movies</h1>
        <p className="text-muted-foreground mt-1">Discover and stream the latest movies</p>
      </div>

      <AdLeaderboard />

      <Carousel title="Trending This Week">
        {trending.results.map((movie, i) => (
          <MediaCard
            key={movie.id}
            id={movie.id}
            mediaType="movie"
            title={movie.title}
            posterPath={movie.poster_path}
            releaseDate={movie.release_date}
            voteAverage={movie.vote_average}
            overview={movie.overview}
            priority={i < 5}
          />
        ))}
      </Carousel>

      <Carousel title="Now Playing">
        {nowPlaying.results.map((movie) => (
          <MediaCard
            key={movie.id}
            id={movie.id}
            mediaType="movie"
            title={movie.title}
            posterPath={movie.poster_path}
            releaseDate={movie.release_date}
            voteAverage={movie.vote_average}
            overview={movie.overview}
          />
        ))}
      </Carousel>

      <AdRectangle />

      <Carousel title="Popular">
        {popular.results.map((movie) => (
          <MediaCard
            key={movie.id}
            id={movie.id}
            mediaType="movie"
            title={movie.title}
            posterPath={movie.poster_path}
            releaseDate={movie.release_date}
            voteAverage={movie.vote_average}
            overview={movie.overview}
          />
        ))}
      </Carousel>

      <Carousel title="Top Rated">
        {topRated.results.map((movie) => (
          <MediaCard
            key={movie.id}
            id={movie.id}
            mediaType="movie"
            title={movie.title}
            posterPath={movie.poster_path}
            releaseDate={movie.release_date}
            voteAverage={movie.vote_average}
            overview={movie.overview}
          />
        ))}
      </Carousel>

      <AdRectangle />

      <AdsterraNative />

      <Carousel title="Upcoming">
        {upcoming.results.map((movie) => (
          <MediaCard
            key={movie.id}
            id={movie.id}
            mediaType="movie"
            title={movie.title}
            posterPath={movie.poster_path}
            releaseDate={movie.release_date}
            voteAverage={movie.vote_average}
            overview={movie.overview}
          />
        ))}
      </Carousel>

      <AdRectangle />

      <InfiniteGrid
        title="More Movies"
        mediaType="movie"
        initialItems={moreMovies.results.map((m) => ({
          id: m.id,
          title: m.title,
          poster_path: m.poster_path,
          release_date: m.release_date,
          vote_average: m.vote_average,
          overview: m.overview,
        }))}
        initialPage={3}
      />
    </div>
  );
}
