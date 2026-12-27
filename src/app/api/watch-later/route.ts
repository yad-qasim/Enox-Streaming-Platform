import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { WatchLater } from "@/lib/models";
import { connectDB } from "@/lib/db";
import { mediaPayloadSchema } from "@/lib/validation";
import { rateLimitRequest, requireUser, unauthorized } from "@/lib/api";

const schema = mediaPayloadSchema.omit({ backdropPath: true });

export async function POST(request: NextRequest) {
  const user = await requireUser();
  if (!user) return unauthorized();

  const limited = rateLimitRequest(request, "watch-later:write", 30, user.userId);
  if (limited) return limited;

  await connectDB();
  try {
    const data = schema.parse(await request.json());

    await WatchLater.findOneAndUpdate(
      { userId: user.userId, tmdbId: data.tmdbId, mediaType: data.mediaType },
      {
        userId: user.userId,
        tmdbId: data.tmdbId,
        mediaType: data.mediaType,
        title: data.title,
        posterPath: data.posterPath ?? null,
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

export async function DELETE(request: NextRequest) {
  const user = await requireUser();
  if (!user) return unauthorized();

  const limited = rateLimitRequest(request, "watch-later:write", 30, user.userId);
  if (limited) return limited;

  await connectDB();
  try {
    const data = schema.pick({ tmdbId: true, mediaType: true }).parse(await request.json());
    await WatchLater.deleteOne({ userId: user.userId, tmdbId: data.tmdbId, mediaType: data.mediaType });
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

  const limited = rateLimitRequest(request, "watch-later:read", 120, user.userId);
  if (limited) return limited;

  await connectDB();
  const items = await WatchLater.find({ userId: user.userId }).sort({ createdAt: -1 }).limit(100).lean();
  return NextResponse.json({ items });
}
