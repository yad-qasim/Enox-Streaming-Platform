import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { WatchHistory } from "@/lib/models";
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

  const limited = rateLimitRequest(request, "history:write", 60, user.userId);
  if (limited) return limited;

  await connectDB();
  try {
    const data = schema.parse(await request.json());

    await WatchHistory.findOneAndUpdate(
      { userId: user.userId, tmdbId: data.tmdbId, mediaType: data.mediaType },
      {
        userId: user.userId,
        tmdbId: data.tmdbId,
        mediaType: data.mediaType,
        title: data.title,
        posterPath: data.posterPath ?? null,
        watchedAt: new Date(),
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

  const limited = rateLimitRequest(request, "history:read", 120, user.userId);
  if (limited) return limited;

  await connectDB();
  const items = await WatchHistory.find({ userId: user.userId }).sort({ updatedAt: -1 }).limit(100).lean();
  return NextResponse.json({ items });
}
