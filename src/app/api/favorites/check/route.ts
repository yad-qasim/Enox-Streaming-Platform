import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { Favorite } from "@/lib/models";
import { connectDB } from "@/lib/db";
import { Types } from "mongoose";

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const tmdbId = Number(searchParams.get("tmdbId"));
  const mediaType = searchParams.get("mediaType") as "movie" | "tv" | null;

  if (!tmdbId || !mediaType) {
    return NextResponse.json({ error: "Missing parameters" }, { status: 400 });
  }

  await connectDB();
  const userId = new Types.ObjectId(session.user.id);
  const favorite = await Favorite.findOne({ userId, tmdbId, mediaType });

  return NextResponse.json({ isFavorite: Boolean(favorite) });
}
