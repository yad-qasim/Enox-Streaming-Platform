import { NextRequest, NextResponse } from "next/server";
import { Favorite } from "@/lib/models";
import { connectDB } from "@/lib/db";
import { mediaTypeSchema, parseTmdbId } from "@/lib/validation";
import { rateLimitRequest, requireUser, unauthorized } from "@/lib/api";

export async function GET(request: NextRequest) {
  const user = await requireUser();
  if (!user) return unauthorized();

  const limited = rateLimitRequest(request, "favorites:check", 120, user.userId);
  if (limited) return limited;

  const { searchParams } = new URL(request.url);
  const tmdbId = parseTmdbId(searchParams.get("tmdbId"));
  const mediaType = mediaTypeSchema.safeParse(searchParams.get("mediaType"));

  if (!tmdbId || !mediaType.success) {
    return NextResponse.json({ error: "Invalid parameters" }, { status: 400 });
  }

  await connectDB();
  const favorite = await Favorite.findOne({ userId: user.userId, tmdbId, mediaType: mediaType.data }).select("_id").lean();
  return NextResponse.json({ isFavorite: Boolean(favorite) });
}
