import { tmdb } from "@/lib/tmdb";
import { Carousel } from "@/components/carousel";
import { MediaCard } from "@/components/media-card";
import { InfiniteGrid } from "@/components/infinite-grid";
import { AdLeaderboard, AdRectangle, AdsterraNative } from "@/components/ads";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "TV Shows",
  description: "Browse and watch popular, top-rated, and trending TV shows on Enox.",
};

export default async function TVPage() {
  const [popular, topRated, airingToday, onTheAir, trending, moreTV] = await Promise.all([
    tmdb.tv.popular(),
    tmdb.tv.topRated(),
    tmdb.tv.airingToday(),
    tmdb.tv.onTheAir(),
    tmdb.trending.tv("week"),
    tmdb.tv.popular(2),
  ]);

  return (
    <div className="space-y-8 py-6 pb-12">
      <div className="px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-black tracking-tight">TV Shows</h1>
        <p className="text-muted-foreground mt-1">Discover and stream the latest TV series</p>
      </div>

      <AdLeaderboard />

      <Carousel title="Trending This Week">
        {trending.results.map((show, i) => (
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

      <Carousel title="Airing Today">
        {airingToday.results.map((show) => (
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

      <AdRectangle />

      <Carousel title="On The Air">
        {onTheAir.results.map((show) => (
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

      <Carousel title="Popular">
        {popular.results.map((show) => (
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

      <AdRectangle />

      <AdsterraNative />

      <Carousel title="Top Rated">
        {topRated.results.map((show) => (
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

      <AdRectangle />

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
  );
}
