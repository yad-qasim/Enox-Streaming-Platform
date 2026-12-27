import { NextResponse, type NextRequest } from "next/server";
import { Types } from "mongoose";
import { auth } from "@/lib/auth";
import { getClientIP, rateLimit } from "@/lib/rate-limit";
import { toObjectId } from "@/lib/validation";

export async function requireUser() {
  const session = await auth();
  const userId = toObjectId(session?.user?.id);
  if (!session?.user?.id || !userId) return null;
  return { session, userId };
}

export async function requireAdmin() {
  const session = await auth();
  const userId = toObjectId(session?.user?.id);
  if (!session?.user?.id || !userId || !session.user.isAdmin) return null;
  return { session, userId };
}

export function unauthorized() {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

export function forbidden() {
  return NextResponse.json({ error: "Forbidden" }, { status: 403 });
}

export function rateLimitRequest(
  request: NextRequest,
  bucket: string,
  maxRequests = 60,
  subject?: string | Types.ObjectId
) {
  const identity = subject?.toString() ?? getClientIP(request);
  const limit = rateLimit(`${bucket}:${identity}`, maxRequests);
  if (limit.success) return null;

  return NextResponse.json(
    { error: "Too many requests. Please try again later." },
    {
      status: 429,
      headers: { "Retry-After": String(Math.ceil(limit.resetIn / 1000)) },
    }
  );
}
