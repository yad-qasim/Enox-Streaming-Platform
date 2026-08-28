import { NextRequest, NextResponse } from "next/server";
import { tmdb } from "@/lib/tmdb";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const timeWindow = (searchParams.get("time_window") as "day" | "week") || "day";

  try {
    const data = await tmdb.trending.all(timeWindow);
    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ error: "Failed to fetch trending" }, { status: 500 });
  }
}
