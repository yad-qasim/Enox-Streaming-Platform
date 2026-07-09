import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { FeatureFlag } from "@/lib/models";
import { connectDB } from "@/lib/db";

const updateSchema = z.object({
  id: z.string(),
  enabled: z.boolean(),
});

export async function PATCH(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.isAdmin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await connectDB();
  try {
    const body = await request.json();
    const data = updateSchema.parse(body);
    await FeatureFlag.findByIdAndUpdate(data.id, { enabled: data.enabled });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.isAdmin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await connectDB();
  try {
    const body = await request.json();
    const { key, name, description } = z.object({
      key: z.string().min(1),
      name: z.string().min(1),
      description: z.string().optional(),
    }).parse(body);

    await FeatureFlag.create({ key, name, description, enabled: true });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
