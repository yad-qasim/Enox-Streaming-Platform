import { NextRequest, NextResponse } from "next/server";
import { tmdb } from "@/lib/tmdb";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const type = (searchParams.get("type") || "all") as string;
  const query = searchParams.get("q") || "";
  const page = Number(searchParams.get("page") || "1");
  const genres = searchParams.get("genres")?.split(",").map(Number).filter(Boolean) || [];
  const year = searchParams.get("year") ? Number(searchParams.get("year")) : undefined;
  const fromYear = searchParams.get("fromYear") ? Number(searchParams.get("fromYear")) : undefined;
  const toYear = searchParams.get("toYear") ? Number(searchParams.get("toYear")) : undefined;
  const sortBy = searchParams.get("sortBy") || undefined;
  const minRating = searchParams.get("minRating") ? Number(searchParams.get("minRating")) : undefined;

  try {
    if (query && (!type || type === "all")) {
      const data = await tmdb.search.multi(query, page);
      const results = (data.results || [])
        .filter((item: { media_type: string }) => item.media_type === "movie" || item.media_type === "tv")
        .map((item: Record<string, unknown> & { id: number; media_type: string }) => ({
          id: item.id,
          mediaType: item.media_type,
          title: (item.media_type === "tv" ? item.name : item.title) as string,
          poster_path: (item.poster_path as string | null) ?? null,
          release_date: (item.release_date as string) ?? null,
          first_air_date: (item.first_air_date as string) ?? null,
          vote_average: (item.vote_average as number) ?? 0,
          overview: (item.overview as string) ?? "",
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
