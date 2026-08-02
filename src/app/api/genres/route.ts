import { NextResponse } from "next/server";
import { tmdb } from "@/lib/tmdb";

export async function GET() {
  try {
    const [movies, tv] = await Promise.all([
      tmdb.genres.movies(),
      tmdb.genres.tv(),
    ]);
    return NextResponse.json({ movies: movies.genres, tv: tv.genres });
  } catch {
    return NextResponse.json({ movies: [], tv: [] }, { status: 500 });
  }
}
