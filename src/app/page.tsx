import { tmdb } from "@/lib/tmdb";
import { Hero } from "@/components/hero";
import { Carousel } from "@/components/carousel";
import { MediaCard } from "@/components/media-card";
import { InfiniteGrid } from "@/components/infinite-grid";
import { auth } from "@/lib/auth";
import { ContinueWatching } from "@/lib/models";
import { connectDB } from "@/lib/db";
import { Types } from "mongoose";

export default async function HomePage() {
  const session = await auth();

  const [homeData, featured, moreMovies, moreTV] = await Promise.all([
    tmdb.getHomeData(),
    tmdb.getFeaturedContent(),
    tmdb.movies.popular(2),
    tmdb.tv.popular(2),
  ]);

  const featuredItems = featured.length > 0 ? featured : [homeData.trendingMovies[0]];

  let continueWatching: Array<{ tmdbId: number; mediaType: string; title: string; posterPath: string | null; season: number | null; episode: number | null; _id?: unknown }> = [];

  if (session?.user?.id) {
    await connectDB();
    const userId = new Types.ObjectId(session.user.id);
    const results = await ContinueWatching.find({ userId }).sort({ updatedAt: -1 }).limit(20).lean();
    continueWatching = results.map((r) => ({
      tmdbId: r.tmdbId,
      mediaType: r.mediaType,
      title: r.title,
      posterPath: r.posterPath,
      season: r.season,
      episode: r.episode,
    }));
  }

  return (
    <div className="space-y-8 pb-12">
      <div className="-mt-16">
        <Hero items={featuredItems as never} />
      </div>

      <div className="space-y-8 -mt-8 relative z-10">
        {continueWatching.length > 0 && (
          <Carousel title="Continue Watching">
            {continueWatching.map((item) => (
              <MediaCard
                key={`${item.tmdbId}-${item.season}-${item.episode}`}
                id={item.tmdbId}
                mediaType={item.mediaType as "movie" | "tv"}
                title={item.title}
                posterPath={item.posterPath}
                releaseDate={null}
                voteAverage={0}
              />
            ))}
          </Carousel>
        )}

        <Carousel title="Trending Movies">
          {homeData.trendingMovies.map((movie, i) => (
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

        <Carousel title="Trending TV Shows">
          {homeData.trendingTV.map((show, i) => (
            <MediaCard
              key={show.id}
              id={show.id}
              mediaType="tv"
              title={show.name}
              posterPath={show.poster_path}
              releaseDate={show.first_air_date}
              voteAverage={show.vote_average}
              overview={show.overview}
              priority={i < 5}
            />
          ))}
        </Carousel>

        <Carousel title="Popular Movies">
          {homeData.popularMovies.map((movie) => (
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

        <Carousel title="Popular TV Shows">
          {homeData.popularTV.map((show) => (
            <MediaCard
              key={show.id}
              id={show.id}
              mediaType="tv"
              title={show.name}
              posterPath={show.poster_path}
              releaseDate={show.first_air_date}
              voteAverage={show.vote_average}
              overview={show.overview}
            />
          ))}
        </Carousel>

        <Carousel title="Top Rated Movies">
          {homeData.topRatedMovies.map((movie) => (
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

        <Carousel title="Top Rated TV Shows">
          {homeData.topRatedTV.map((show) => (
            <MediaCard
              key={show.id}
              id={show.id}
              mediaType="tv"
              title={show.name}
              posterPath={show.poster_path}
              releaseDate={show.first_air_date}
              voteAverage={show.vote_average}
              overview={show.overview}
            />
          ))}
        </Carousel>

        <Carousel title="Upcoming Movies">
          {homeData.upcomingMovies.map((movie) => (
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

        <Carousel title="Airing Today">
          {homeData.airingToday.map((show) => (
            <MediaCard
              key={show.id}
              id={show.id}
              mediaType="tv"
              title={show.name}
              posterPath={show.poster_path}
              releaseDate={show.first_air_date}
              voteAverage={show.vote_average}
              overview={show.overview}
            />
          ))}
        </Carousel>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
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
          <InfiniteGrid
            title="More TV Shows"
            mediaType="tv"
            initialItems={moreTV.results.map((s) => ({
              id: s.id,
              title: s.name,
              poster_path: s.poster_path,
              first_air_date: s.first_air_date,
              vote_average: s.vote_average,
              overview: s.overview,
            }))}
            initialPage={3}
          />
        </div>
      </div>
    </div>
  );
}
