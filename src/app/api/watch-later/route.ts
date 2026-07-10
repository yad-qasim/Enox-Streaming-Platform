import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { WatchLater } from "@/lib/models";
import { connectDB } from "@/lib/db";
import { Types } from "mongoose";

const schema = z.object({
  tmdbId: z.number(),
  mediaType: z.enum(["movie", "tv"]),
  title: z.string(),
  posterPath: z.string().nullable().optional(),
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

    await WatchLater.findOneAndUpdate(
      { userId, tmdbId: data.tmdbId, mediaType: data.mediaType },
      {
        userId,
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
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectDB();
  try {
    const body = await request.json();
    const { tmdbId, mediaType } = z.object({
      tmdbId: z.number(),
      mediaType: z.enum(["movie", "tv"]),
    }).parse(body);
    const userId = new Types.ObjectId(session.user.id);

    await WatchLater.deleteOne({ userId, tmdbId, mediaType });

    return NextResponse.json({ success: true });
  } catch {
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
  const items = await WatchLater.find({ userId }).sort({ createdAt: -1 }).limit(50);

  return NextResponse.json({ items });
}
