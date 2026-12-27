import { NextRequest, NextResponse } from "next/server";
import { tmdb } from "@/lib/tmdb";
import { rateLimit, getClientIP } from "@/lib/rate-limit";

export async function GET(request: NextRequest) {
  const ip = getClientIP(request);
  const limit = rateLimit(`search:${ip}`, 30);

  if (!limit.success) {
    return NextResponse.json(
      { results: [], error: "Too many requests" },
      { status: 429 }
    );
  }

  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q")?.trim().slice(0, 120);

  if (!query || query.trim().length < 1) {
    return NextResponse.json({ results: [] });
  }

  try {
    const data = await tmdb.search.multi(query);
    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ results: [], error: "Search failed" }, { status: 500 });
  }
}
