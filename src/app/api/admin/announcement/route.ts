import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { Announcement } from "@/lib/models";
import { connectDB } from "@/lib/db";
import { objectIdSchema } from "@/lib/validation";
import { forbidden, rateLimitRequest, requireAdmin } from "@/lib/api";

const createSchema = z.object({
  message: z.string().trim().min(1).max(500),
  type: z.enum(["info", "warning", "success", "error"]).default("info"),
});

const updateSchema = z.object({
  id: objectIdSchema,
  active: z.boolean(),
});

export async function POST(request: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return forbidden();

  const limited = rateLimitRequest(request, "admin:announcement", 30, admin.userId);
  if (limited) return limited;

  await connectDB();
  try {
    const data = createSchema.parse(await request.json());
    await Announcement.create({ message: data.message, type: data.type, active: true });
    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return forbidden();

  const limited = rateLimitRequest(request, "admin:announcement", 30, admin.userId);
  if (limited) return limited;

  await connectDB();
  try {
    const data = updateSchema.parse(await request.json());
    await Announcement.findByIdAndUpdate(data.id, { active: data.active });
    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return forbidden();

  const limited = rateLimitRequest(request, "admin:announcement", 30, admin.userId);
  if (limited) return limited;

  await connectDB();
  const { searchParams } = new URL(request.url);
  const parsedId = objectIdSchema.safeParse(searchParams.get("id"));
  if (!parsedId.success) return NextResponse.json({ error: "Invalid id" }, { status: 400 });

  await Announcement.findByIdAndDelete(parsedId.data);
  return NextResponse.json({ success: true });
}
