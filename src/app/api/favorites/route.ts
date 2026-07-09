import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { Favorite } from "@/lib/models";
import { connectDB } from "@/lib/db";
import { Types } from "mongoose";

const favoriteSchema = z.object({
  tmdbId: z.number(),
  mediaType: z.enum(["movie", "tv"]),
  title: z.string(),
  posterPath: z.string().nullable().optional(),
  backdropPath: z.string().nullable().optional(),
});

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectDB();
  try {
    const body = await request.json();
    const data = favoriteSchema.parse(body);
    const userId = new Types.ObjectId(session.user.id);

    await Favorite.findOneAndUpdate(
      { userId, tmdbId: data.tmdbId, mediaType: data.mediaType },
      {
        userId,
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
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectDB();
  try {
    const body = await request.json();
    const data = favoriteSchema.pick({ tmdbId: true, mediaType: true }).parse(body);
    const userId = new Types.ObjectId(session.user.id);

    await Favorite.deleteOne({ userId, tmdbId: data.tmdbId, mediaType: data.mediaType });

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Failed to remove favorite" }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectDB();
  const userId = new Types.ObjectId(session.user.id);
  const favorites = await Favorite.find({ userId }).sort({ createdAt: -1 });

  return NextResponse.json({ favorites });
}
