import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { User } from "@/lib/models";
import { connectDB } from "@/lib/db";
import { rateLimit, getClientIP } from "@/lib/rate-limit";

const registerSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(320),
  password: z.string().min(8).max(100),
});

export async function POST(request: NextRequest) {
  const ip = getClientIP(request);
  const limit = rateLimit(`register:${ip}`, 5);

  if (!limit.success) {
    return NextResponse.json(
      { error: "Too many requests. Please try again later." },
      { status: 429, headers: { "Retry-After": String(Math.ceil(limit.resetIn / 1000)) } }
    );
  }

  await connectDB();
  try {
    const body = await request.json();
    const data = registerSchema.parse(body);
    const email = data.email.toLowerCase();

    const existing = await User.findOne({ email }).select("_id").lean();
    if (!existing) {
      const hashedPassword = await bcrypt.hash(data.password, 12);
      await User.create({
        name: data.name,
        email,
        password: hashedPassword,
        role: "user",
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid registration details" }, { status: 400 });
    }
    return NextResponse.json({ error: "Registration failed" }, { status: 500 });
  }
}
