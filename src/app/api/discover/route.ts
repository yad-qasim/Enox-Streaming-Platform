import { NextRequest, NextResponse } from "next/server";
import { tmdb } from "@/lib/tmdb";
import { parseBoundedInt } from "@/lib/validation";
import { rateLimitRequest } from "@/lib/api";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type") || "all";
  if (!["all", "movie", "tv"].includes(type)) {
    return NextResponse.json({ error: "Invalid type" }, { status: 400 });
  }

  const limited = rateLimitRequest(request, "discover", 120);
  if (limited) return limited;

  const query = (searchParams.get("q") || "").trim().slice(0, 120);
  const page = parseBoundedInt(searchParams.get("page"), 1, 1, 500);
  const genres = (searchParams.get("genres")?.split(",").map(Number) || [])
    .filter((genre) => Number.isInteger(genre) && genre > 0 && genre < 100000)
    .slice(0, 20);
  const parseYear = (value: string | null) => {
    if (!value) return undefined;
    const yearValue = Number(value);
    return Number.isInteger(yearValue) && yearValue >= 1870 && yearValue <= 2100 ? yearValue : undefined;
  };
  const year = parseYear(searchParams.get("year"));
  const fromYear = parseYear(searchParams.get("fromYear"));
  const toYear = parseYear(searchParams.get("toYear"));
  const allowedSorts = new Set([
    "popularity.desc",
    "popularity.asc",
    "vote_average.desc",
    "vote_average.asc",
    "primary_release_date.desc",
    "primary_release_date.asc",
    "first_air_date.desc",
    "first_air_date.asc",
    "revenue.desc",
    "title.asc",
  ]);
  const requestedSortBy = searchParams.get("sortBy") || undefined;
  const sortBy = requestedSortBy && allowedSorts.has(requestedSortBy) ? requestedSortBy : undefined;
  const requestedMinRating = searchParams.get("minRating") ? Number(searchParams.get("minRating")) : undefined;
  const minRating = requestedMinRating !== undefined && Number.isFinite(requestedMinRating)
    ? Math.min(10, Math.max(0, requestedMinRating))
    : undefined;

  try {
    if (query && (!type || type === "all")) {
      const data = await tmdb.search.multi(query, page);
      const results = (data.results || [])
        .filter((item) => item.media_type === "movie" || item.media_type === "tv")
        .map((item) => ({
          id: item.id,
          mediaType: item.media_type,
          title: (item.media_type === "tv" ? item.name : item.title) as string,
          poster_path: item.poster_path ?? null,
          release_date: item.release_date ?? null,
          first_air_date: item.first_air_date ?? null,
          vote_average: item.vote_average ?? 0,
          overview: item.overview ?? "",
        }));
      return NextResponse.json({ page: data.page, totalPages: data.total_pages, results });
    }

    if (query && type === "movie") {
      const data = await tmdb.search.movies(query, page);
      return NextResponse.json({
        page: data.page,
        totalPages: data.total_pages,
        results: data.results.map((m) => ({
          id: m.id,
          mediaType: "movie" as const,
          title: m.title,
          poster_path: m.poster_path,
          release_date: m.release_date,
          vote_average: m.vote_average,
          overview: m.overview,
        })),
      });
    }

    if (query && type === "tv") {
      const data = await tmdb.search.tv(query, page);
      return NextResponse.json({
        page: data.page,
        totalPages: data.total_pages,
        results: data.results.map((s) => ({
          id: s.id,
          mediaType: "tv" as const,
          title: s.name,
          poster_path: s.poster_path,
          first_air_date: s.first_air_date,
          vote_average: s.vote_average,
          overview: s.overview,
        })),
      });
    }

    if (!type || type === "all") {
      const [movieData, tvData] = await Promise.all([
        tmdb.discover.movies({ page, genres, year, fromYear, toYear, sortBy, minRating }),
        tmdb.discover.tv({ page, genres, year, fromYear, toYear, sortBy, minRating }),
      ]);
      const results = [
        ...movieData.results.map((m) => ({
          id: m.id,
          mediaType: "movie" as const,
          title: m.title,
          poster_path: m.poster_path,
          release_date: m.release_date,
          vote_average: m.vote_average,
          overview: m.overview,
        })),
        ...tvData.results.map((s) => ({
          id: s.id,
          mediaType: "tv" as const,
          title: s.name,
          poster_path: s.poster_path,
          first_air_date: s.first_air_date,
          vote_average: s.vote_average,
          overview: s.overview,
        })),
      ].sort((a, b) => b.vote_average - a.vote_average);

      return NextResponse.json({ page, totalPages: Math.max(movieData.total_pages, tvData.total_pages), results });
    }

    if (type === "movie") {
      const data = await tmdb.discover.movies({ page, genres, year, fromYear, toYear, sortBy, minRating });
      return NextResponse.json({
        page: data.page,
        totalPages: data.total_pages,
        results: data.results.map((m) => ({
          id: m.id,
          mediaType: "movie" as const,
          title: m.title,
          poster_path: m.poster_path,
          release_date: m.release_date,
          vote_average: m.vote_average,
          overview: m.overview,
        })),
      });
    }

    if (type === "tv") {
      const data = await tmdb.discover.tv({ page, genres, year, fromYear, toYear, sortBy, minRating });
      return NextResponse.json({
        page: data.page,
        totalPages: data.total_pages,
        results: data.results.map((s) => ({
          id: s.id,
          mediaType: "tv" as const,
          title: s.name,
          poster_path: s.poster_path,
          first_air_date: s.first_air_date,
          vote_average: s.vote_average,
          overview: s.overview,
        })),
      });
    }

    return NextResponse.json({ results: [] });
  } catch {
    return NextResponse.json({ error: "Failed to fetch" }, { status: 500 });
  }
}
