import { NextResponse } from "next/server";
import { env } from "@/lib/env";

export const dynamic = "force-dynamic";

export function GET() {
  const publisherId = env.ADSENSE_PUBLISHER_ID ?? env.NEXT_PUBLIC_ADSENSE_CLIENT;
  if (!publisherId) {
    return new NextResponse("Not found", { status: 404 });
  }

  return new NextResponse(`google.com, ${publisherId}, DIRECT, f08c47fec0942fa0a\n`, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
