import { NextResponse } from "next/server";
import { tmdb } from "@/lib/tmdb";
import { auth } from "@/lib/auth";
import { ContinueWatching, WatchHistory } from "@/lib/models";
import { connectDB } from "@/lib/db";
import { Types } from "mongoose";

export async function GET() {
  const session = await auth();
  const historyItems: Array<{ tmdbId: number; mediaType: "movie" | "tv"; title: string }> = [];

  if (session?.user?.id) {
    await connectDB();
    const userId = new Types.ObjectId(session.user.id);
    const cw = await ContinueWatching.find({ userId }).sort({ updatedAt: -1 }).limit(5).lean();
    const wh = await WatchHistory.find({ userId }).sort({ updatedAt: -1 }).limit(5).lean();
    const seen = new Set<string>();
    for (const item of [...cw, ...wh]) {
      const key = `${item.tmdbId}-${item.mediaType}`;
      if (!seen.has(key)) {
        seen.add(key);
        historyItems.push({ tmdbId: item.tmdbId, mediaType: item.mediaType as "movie" | "tv", title: item.title });
      }
    }
  }

  if (historyItems.length === 0) {
    return NextResponse.json({ sections: [] });
  }

  const sections: Array<{ title: string; items: Array<Record<string, unknown>> }> = [];

  const seenIds = new Set(historyItems.map((h) => h.tmdbId));

  for (const item of historyItems.slice(0, 3)) {
    try {
      const recs = item.mediaType === "movie"
        ? await tmdb.movies.recommendations(item.tmdbId)
        : await tmdb.tv.recommendations(item.tmdbId);

      const filtered = (recs.results || []).filter((r: { id: number }) => !seenIds.has(r.id)).slice(0, 20);

      if (filtered.length > 0) {
        sections.push({
          title: `Because you watched ${item.title}`,
          items: filtered as unknown as Array<Record<string, unknown>>,
        });
      }
    } catch {
      // Skip failed fetches
    }
  }

  return NextResponse.json({ sections });
}
