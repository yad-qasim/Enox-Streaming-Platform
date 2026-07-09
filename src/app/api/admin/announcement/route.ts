import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { Announcement } from "@/lib/models";
import { connectDB } from "@/lib/db";

const createSchema = z.object({
  message: z.string().min(1).max(500),
  type: z.enum(["info", "warning", "success", "error"]).default("info"),
});

const updateSchema = z.object({
  id: z.string(),
  active: z.boolean(),
});

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.isAdmin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await connectDB();
  try {
    const body = await request.json();
    const data = createSchema.parse(body);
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
  const session = await auth();
  if (!session?.user?.isAdmin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await connectDB();
  try {
    const body = await request.json();
    const data = updateSchema.parse(body);
    await Announcement.findByIdAndUpdate(data.id, { active: data.active });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.isAdmin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await connectDB();
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  await Announcement.findByIdAndDelete(id);
  return NextResponse.json({ success: true });
}
