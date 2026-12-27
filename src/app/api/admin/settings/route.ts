import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { AppSettings } from "@/lib/models";
import { connectDB } from "@/lib/db";
import { forbidden, rateLimitRequest, requireAdmin } from "@/lib/api";

const schema = z.object({
  key: z.string().trim().regex(/^[a-z0-9][a-z0-9_.-]{0,99}$/i),
  value: z.string().max(2000),
});

export async function POST(request: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return forbidden();

  const limited = rateLimitRequest(request, "admin:settings", 30, admin.userId);
  if (limited) return limited;

  await connectDB();
  try {
    const data = schema.parse(await request.json());
    await AppSettings.findOneAndUpdate(
      { key: data.key },
      { key: data.key, value: data.value },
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
