import { NextRequest, NextResponse } from "next/server";
import { tmdb } from "@/lib/tmdb";
import { parseBoundedInt } from "@/lib/validation";
import { rateLimitRequest } from "@/lib/api";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type") as "movie" | "tv" | null;
  const page = parseBoundedInt(searchParams.get("page"), 1, 1, 500);

  const limited = rateLimitRequest(request, "browse", 120);
  if (limited) return limited;

  if (!type || (type !== "movie" && type !== "tv")) {
    return NextResponse.json({ error: "Invalid type" }, { status: 400 });
  }

  try {
    if (type === "movie") {
      const data = await tmdb.movies.popular(page);
      return NextResponse.json({
        page: data.page,
        totalPages: data.total_pages,
        results: data.results.map((m) => ({
          id: m.id,
          title: m.title,
          poster_path: m.poster_path,
          release_date: m.release_date,
          vote_average: m.vote_average,
          overview: m.overview,
        })),
      });
    } else {
      const data = await tmdb.tv.popular(page);
      return NextResponse.json({
        page: data.page,
        totalPages: data.total_pages,
        results: data.results.map((s) => ({
          id: s.id,
          title: s.name,
          poster_path: s.poster_path,
          first_air_date: s.first_air_date,
          vote_average: s.vote_average,
          overview: s.overview,
        })),
      });
    }
  } catch {
    return NextResponse.json({ error: "Failed to fetch" }, { status: 500 });
  }
}
