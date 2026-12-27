import { NextRequest, NextResponse } from "next/server";
import { tmdb } from "@/lib/tmdb";
import { mediaTypeSchema, parseTmdbId, isValidYouTubeKey } from "@/lib/validation";
import { rateLimitRequest } from "@/lib/api";

export async function GET(request: NextRequest) {
  const limited = rateLimitRequest(request, "trailer", 60);
  if (limited) return limited;

  const { searchParams } = new URL(request.url);
  const tmdbId = parseTmdbId(searchParams.get("tmdbId"));
  const mediaType = mediaTypeSchema.safeParse(searchParams.get("mediaType"));

  if (!tmdbId || !mediaType.success) {
    return NextResponse.json({ error: "Invalid parameters" }, { status: 400 });
  }

  try {
    const data = mediaType.data === "movie"
      ? await tmdb.movies.videos(tmdbId)
      : await tmdb.tv.details(tmdbId).then((show) => ({
          results: (show as { videos?: { results?: Array<{ key: string; site: string; type: string }> } }).videos?.results ?? [],
        }));

    const trailer = data.results.find(
      (video: { key: string; site: string; type: string }) =>
        video.site === "YouTube" && (video.type === "Trailer" || video.type === "Teaser") && isValidYouTubeKey(video.key)
    );

    return NextResponse.json({ trailerKey: trailer?.key ?? null });
  } catch {
    return NextResponse.json({ trailerKey: null }, { status: 502 });
  }
}
