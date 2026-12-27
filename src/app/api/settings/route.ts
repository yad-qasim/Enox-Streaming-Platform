import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { UserSettings } from "@/lib/models";
import { connectDB } from "@/lib/db";
import { rateLimitRequest, requireUser, unauthorized } from "@/lib/api";

const schema = z.object({
  subtitleLang: z.string().regex(/^[a-z]{2,3}(-[A-Za-z]{2,4})?$/i),
  autoplay: z.boolean(),
  preferredQuality: z.enum(["auto", "360p", "480p", "720p", "1080p", "4k"]),
});

export async function POST(request: NextRequest) {
  const user = await requireUser();
  if (!user) return unauthorized();

  const limited = rateLimitRequest(request, "settings:write", 30, user.userId);
  if (limited) return limited;

  await connectDB();
  try {
    const data = schema.parse(await request.json());

    await UserSettings.findOneAndUpdate(
      { userId: user.userId },
      {
        userId: user.userId,
        subtitleLanguage: data.subtitleLang,
        autoplay: data.autoplay,
        preferredQuality: data.preferredQuality,
      },
      { upsert: true, new: true }
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }
    return NextResponse.json({ error: "Failed to save settings" }, { status: 500 });
  }
}
