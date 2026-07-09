import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { UserSettings } from "@/lib/models";
import { connectDB } from "@/lib/db";
import { Types } from "mongoose";

const schema = z.object({
  subtitleLang: z.string().min(2).max(5),
  autoplay: z.boolean(),
  preferredQuality: z.string(),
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

    await UserSettings.findOneAndUpdate(
      { userId },
      {
        userId,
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
