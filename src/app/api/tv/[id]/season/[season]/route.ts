import { NextRequest, NextResponse } from "next/server";
import { tmdb } from "@/lib/tmdb";
import { parseTmdbId } from "@/lib/validation";
import { rateLimitRequest } from "@/lib/api";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string; season: string }> }
) {
  const { id, season } = await params;
  const tvId = parseTmdbId(id);
  const seasonNumber = Number(season);

  const limited = rateLimitRequest(_request, "tv-season", 120);
  if (limited) return limited;

  if (!tvId || !Number.isInteger(seasonNumber) || seasonNumber < 0 || seasonNumber > 1000) {
    return NextResponse.json({ error: "Invalid parameters" }, { status: 400 });
  }

  try {
    const data = await tmdb.tv.season(tvId, seasonNumber);
    return NextResponse.json({ episodes: data.episodes ?? [] });
  } catch {
    return NextResponse.json({ error: "Failed to fetch episodes" }, { status: 500 });
  }
}
