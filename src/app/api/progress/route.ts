import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { ContinueWatching } from "@/lib/models";
import { connectDB } from "@/lib/db";
import { mediaTypeSchema, tmdbIdSchema, titleSchema } from "@/lib/validation";
import { rateLimitRequest, requireUser, unauthorized } from "@/lib/api";

const schema = z.object({
  tmdbId: tmdbIdSchema,
  mediaType: mediaTypeSchema,
  title: titleSchema,
  season: z.number().int().min(0).max(1000).nullable().optional(),
  episode: z.number().int().min(0).max(10000).nullable().optional(),
  position: z.number().min(0).max(24 * 60 * 60),
  duration: z.number().min(0).max(24 * 60 * 60),
});

export async function POST(request: NextRequest) {
  const user = await requireUser();
  if (!user) return unauthorized();

  const limited = rateLimitRequest(request, "progress:write", 120, user.userId);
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
        season: seasonKey,
        episode: episodeKey,
        position: data.position,
        duration: data.duration,
      },
      { upsert: true, new: true }
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }
    return NextResponse.json({ error: "Failed to save progress" }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  const user = await requireUser();
  if (!user) return unauthorized();

  const limited = rateLimitRequest(request, "progress:read", 120, user.userId);
  if (limited) return limited;

  await connectDB();
  const items = await ContinueWatching.find({ userId: user.userId }).sort({ updatedAt: -1 }).limit(50).lean();
  return NextResponse.json({ items });
}
