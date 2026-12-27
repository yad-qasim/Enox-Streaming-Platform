import { NextRequest, NextResponse } from "next/server";
import { tmdb } from "@/lib/tmdb";
import { rateLimitRequest } from "@/lib/api";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const requestedWindow = searchParams.get("time_window");
  const timeWindow = requestedWindow === "week" ? "week" : "day";

  const limited = rateLimitRequest(request, "trending", 120);
  if (limited) return limited;

  try {
    const data = await tmdb.trending.all(timeWindow);
    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ error: "Failed to fetch trending" }, { status: 500 });
  }
}
