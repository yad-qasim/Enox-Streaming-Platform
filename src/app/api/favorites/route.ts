import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { Favorite } from "@/lib/models";
import { connectDB } from "@/lib/db";
import { mediaPayloadSchema } from "@/lib/validation";
import { rateLimitRequest, requireUser, unauthorized } from "@/lib/api";

export async function POST(request: NextRequest) {
  const user = await requireUser();
  if (!user) return unauthorized();

  const limited = rateLimitRequest(request, "favorites:write", 30, user.userId);
  if (limited) return limited;

  await connectDB();
  try {
    const data = mediaPayloadSchema.parse(await request.json());

    await Favorite.findOneAndUpdate(
      { userId: user.userId, tmdbId: data.tmdbId, mediaType: data.mediaType },
      {
        userId: user.userId,
        tmdbId: data.tmdbId,
        mediaType: data.mediaType,
        title: data.title,
        posterPath: data.posterPath ?? null,
        backdropPath: data.backdropPath ?? null,
      },
      { upsert: true, new: true }
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }
    return NextResponse.json({ error: "Failed to add favorite" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const user = await requireUser();
  if (!user) return unauthorized();

  const limited = rateLimitRequest(request, "favorites:write", 30, user.userId);
  if (limited) return limited;

  await connectDB();
  try {
    const data = mediaPayloadSchema.pick({ tmdbId: true, mediaType: true }).parse(await request.json());
    await Favorite.deleteOne({ userId: user.userId, tmdbId: data.tmdbId, mediaType: data.mediaType });
    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }
    return NextResponse.json({ error: "Failed to remove favorite" }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  const user = await requireUser();
  if (!user) return unauthorized();

  const limited = rateLimitRequest(request, "favorites:read", 120, user.userId);
  if (limited) return limited;

  await connectDB();
  const favorites = await Favorite.find({ userId: user.userId }).sort({ createdAt: -1 }).limit(200).lean();
  return NextResponse.json({ favorites });
}
