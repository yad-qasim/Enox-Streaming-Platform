import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { ContinueWatching } from "@/lib/models";
import { connectDB } from "@/lib/db";
import { mediaPayloadSchema } from "@/lib/validation";
import { rateLimitRequest, requireUser, unauthorized } from "@/lib/api";

const schema = mediaPayloadSchema.omit({ backdropPath: true }).extend({
  season: z.number().int().min(0).max(1000).nullable().optional(),
  episode: z.number().int().min(0).max(10000).nullable().optional(),
});

export async function POST(request: NextRequest) {
  const user = await requireUser();
  if (!user) return unauthorized();

  const limited = rateLimitRequest(request, "continue-watching:write", 60, user.userId);
  if (limited) return limited;

  await connectDB();
  try {
    const data = schema.parse(await request.json());
    const seasonKey = data.season ?? 0;
    const episodeKey = data.episode ?? 0;

    await ContinueWatching.findOneAndUpdate(
      { userId: user.userId, tmdbId: data.tmdbId, mediaType: data.mediaType, season: seasonKey, episode: episodeKey },
      {
        userId: user.userId,
        tmdbId: data.tmdbId,
        mediaType: data.mediaType,
        title: data.title,
        posterPath: data.posterPath ?? null,
        season: seasonKey,
        episode: episodeKey,
      },
      { upsert: true, new: true }
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  const user = await requireUser();
  if (!user) return unauthorized();

  const limited = rateLimitRequest(request, "continue-watching:read", 120, user.userId);
  if (limited) return limited;

  await connectDB();
  const items = await ContinueWatching.find({ userId: user.userId }).sort({ updatedAt: -1 }).limit(50).lean();
  return NextResponse.json({ items });
}
