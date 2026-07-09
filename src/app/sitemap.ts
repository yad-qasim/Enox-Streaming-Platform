import type { MetadataRoute } from "next";
import { env } from "@/lib/env";
import { tmdb } from "@/lib/tmdb";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = env.APP_URL;

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, lastModified: new Date(), changeFrequency: "daily", priority: 1 },
    { url: `${baseUrl}/movies`, lastModified: new Date(), changeFrequency: "daily", priority: 0.9 },
    { url: `${baseUrl}/tv`, lastModified: new Date(), changeFrequency: "daily", priority: 0.9 },
    { url: `${baseUrl}/login`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.3 },
  ];

  try {
    const [trendingMovies, trendingTV, popularMovies, popularTV] = await Promise.all([
      tmdb.trending.movies("week"),
      tmdb.trending.tv("week"),
      tmdb.movies.popular(),
      tmdb.tv.popular(),
    ]);

    const movieRoutes: MetadataRoute.Sitemap = [
      ...trendingMovies.results,
      ...popularMovies.results,
    ]
      .filter((m, i, arr) => arr.findIndex((x) => x.id === m.id) === i)
      .map((movie) => ({
        url: `${baseUrl}/movie/${movie.id}`,
        lastModified: new Date(),
        changeFrequency: "weekly" as const,
        priority: 0.7,
      }));

    const tvRoutes: MetadataRoute.Sitemap = [
      ...trendingTV.results,
      ...popularTV.results,
    ]
      .filter((t, i, arr) => arr.findIndex((x) => x.id === t.id) === i)
      .map((show) => ({
        url: `${baseUrl}/tv/${show.id}`,
        lastModified: new Date(),
        changeFrequency: "weekly" as const,
        priority: 0.7,
      }));

    return [...staticRoutes, ...movieRoutes, ...tvRoutes];
  } catch {
    return staticRoutes;
  }
}
