import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { AppSettings } from "@/lib/models";
import { connectDB } from "@/lib/db";

const schema = z.object({
  key: z.string().min(1),
  value: z.string(),
});

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.isAdmin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await connectDB();
  try {
    const body = await request.json();
    const data = schema.parse(body);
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
