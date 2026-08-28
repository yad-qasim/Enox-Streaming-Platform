import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { ContinueWatching } from "@/lib/models";
import { connectDB } from "@/lib/db";
import { Types } from "mongoose";

const schema = z.object({
  tmdbId: z.number(),
  mediaType: z.enum(["movie", "tv"]),
  title: z.string(),
  posterPath: z.string().nullable().optional(),
  season: z.number().nullable().optional(),
  episode: z.number().nullable().optional(),
});

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectDB();
  try {
    const body = await request.json();
    const data = schema.parse(body);
    const userId = new Types.ObjectId(session.user.id);

    await ContinueWatching.findOneAndUpdate(
      { userId, tmdbId: data.tmdbId, mediaType: data.mediaType, season: data.season ?? null, episode: data.episode ?? null },
      {
        userId,
        tmdbId: data.tmdbId,
        mediaType: data.mediaType,
        title: data.title,
        posterPath: data.posterPath ?? null,
        season: data.season ?? null,
        episode: data.episode ?? null,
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
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectDB();
  const userId = new Types.ObjectId(session.user.id);
  const items = await ContinueWatching.find({ userId }).sort({ updatedAt: -1 }).limit(20).lean();

  return NextResponse.json({ items });
}
