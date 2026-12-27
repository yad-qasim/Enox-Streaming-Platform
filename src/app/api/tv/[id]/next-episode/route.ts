import { NextResponse } from "next/server";
import { tmdb } from "@/lib/tmdb";
import { tvmaze } from "@/lib/tvmaze";
import { parseTmdbId } from "@/lib/validation";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const tvId = parseTmdbId(id);
  if (!tvId) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }

  try {
    const details = await tmdb.tv.details(tvId);
    const imdbId = details.external_ids?.imdb_id;

    // Try TVMaze first for exact airtime (airstamp has exact UTC timestamp)
    if (imdbId) {
      const tvmazeResult = await tvmaze.getNextEpisode(imdbId);
      if (tvmazeResult) {
        const { episode, show } = tvmazeResult;
        return NextResponse.json({
          nextEpisode: {
            season_number: episode.season,
            episode_number: episode.number,
            air_date: episode.airdate,
            airstamp: episode.airstamp,
            airtime: episode.airtime,
            name: episode.name,
            overview: episode.summary?.replace(/<[^>]*>/g, "") || "",
            still_path: null,
            network: show.network?.name || show.webChannel?.name || null,
            networkCountry: show.network?.country?.code || show.webChannel?.country?.code || null,
          },
          source: "tvmaze",
        });
      }
    }

    // Fallback to TMDB air_date (date only, no exact time)
    const seasons = details.seasons ?? [];

    // Find the latest season with episodes
    const validSeasons = seasons
      .filter((s) => s.season_number > 0)
      .sort((a, b) => b.season_number - a.season_number);

    for (const season of validSeasons) {
      try {
        const seasonData = await tmdb.tv.season(tvId, season.season_number);
        const episodes = seasonData.episodes ?? [];

        // Find the first unaired episode (air_date in the future)
        const now = new Date();
        const upcoming = episodes
          .filter((ep) => ep.air_date && new Date(ep.air_date + "T00:00:00") >= now)
          .sort((a, b) => new Date(a.air_date!).getTime() - new Date(b.air_date!).getTime());

        if (upcoming.length > 0) {
          const next = upcoming[0];
          return NextResponse.json({
            nextEpisode: {
              season_number: next.season_number,
              episode_number: next.episode_number,
              air_date: next.air_date,
              airstamp: null,
              airtime: null,
              name: next.name,
              overview: next.overview,
              still_path: next.still_path,
              network: null,
              networkCountry: null,
            },
            source: "tmdb",
          });
        }
      } catch {}
    }

    return NextResponse.json({ nextEpisode: null });
  } catch {
    return NextResponse.json({ nextEpisode: null });
  }
}
