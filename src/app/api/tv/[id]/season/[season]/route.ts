import { NextRequest, NextResponse } from "next/server";
import { tmdb } from "@/lib/tmdb";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string; season: string }> }
) {
  const { id, season } = await params;
  const tvId = Number(id);
  const seasonNumber = Number(season);

  try {
    const data = await tmdb.tv.season(tvId, seasonNumber);
    return NextResponse.json({ episodes: data.episodes ?? [] });
  } catch {
    return NextResponse.json({ error: "Failed to fetch episodes" }, { status: 500 });
  }
}
