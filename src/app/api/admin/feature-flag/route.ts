import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { FeatureFlag } from "@/lib/models";
import { connectDB } from "@/lib/db";
import { objectIdSchema } from "@/lib/validation";
import { forbidden, rateLimitRequest, requireAdmin } from "@/lib/api";

const updateSchema = z.object({
  id: objectIdSchema,
  enabled: z.boolean(),
});

const createSchema = z.object({
  key: z.string().trim().regex(/^[a-z0-9][a-z0-9_-]{0,63}$/i),
  name: z.string().trim().min(1).max(100),
  description: z.string().trim().max(500).optional(),
});

export async function PATCH(request: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return forbidden();

  const limited = rateLimitRequest(request, "admin:feature-flag", 30, admin.userId);
  if (limited) return limited;

  await connectDB();
  try {
    const data = updateSchema.parse(await request.json());
    await FeatureFlag.findByIdAndUpdate(data.id, { enabled: data.enabled });
    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return forbidden();

  const limited = rateLimitRequest(request, "admin:feature-flag", 30, admin.userId);
  if (limited) return limited;

  await connectDB();
  try {
    const data = createSchema.parse(await request.json());
    await FeatureFlag.create({ ...data, enabled: true });
    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
