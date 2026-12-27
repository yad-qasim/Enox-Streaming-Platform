import { NextRequest, NextResponse } from "next/server";
import { tvmaze } from "@/lib/tvmaze";
import { parseBoundedInt } from "@/lib/validation";
import { rateLimitRequest } from "@/lib/api";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const requestedCountry = searchParams.get("country") || "US";
  const country = /^[A-Z]{2}$/i.test(requestedCountry) ? requestedCountry.toUpperCase() : "US";
  const days = parseBoundedInt(searchParams.get("days"), 7, 1, 14);

  const limited = rateLimitRequest(request, "schedule", 60);
  if (limited) return limited;

  const results: Array<{
    show: { id: number; name: string; image: string | null; network: string | null };
    episode: {
      season: number;
      number: number;
      name: string;
      airstamp: string;
      airdate: string;
      airtime: string;
      image: string | null;
      summary: string | null;
    };
  }> = [];

  const now = new Date();

  for (let i = 0; i < days; i++) {
    const date = new Date(now);
    date.setDate(date.getDate() + i);
    const dateStr = date.toISOString().split("T")[0];

    const [tvSchedule, webSchedule] = await Promise.all([
      tvmaze.getSchedule(country, dateStr),
      tvmaze.getWebSchedule(country, dateStr),
    ]);

    const allItems = [...(tvSchedule ?? []), ...(webSchedule ?? [])];

    for (const item of allItems) {
      // Only include future episodes
      if (!item.airstamp || new Date(item.airstamp) <= now) continue;

      results.push({
        show: {
          id: item.show.id,
          name: item.show.name,
          image: item.show.image?.medium || null,
          network: item.show.network?.name || item.show.webChannel?.name || null,
        },
        episode: {
          season: item.season,
          number: item.number,
          name: item.name,
          airstamp: item.airstamp,
          airdate: item.airdate,
          airtime: item.airtime,
          image: item.image?.medium || null,
          summary: item.summary?.replace(/<[^>]*>/g, "") || null,
        },
      });
    }
  }

  // Sort by air time
  results.sort((a, b) => new Date(a.episode.airstamp).getTime() - new Date(b.episode.airstamp).getTime());

  return NextResponse.json({ episodes: results.slice(0, 30) });
}
