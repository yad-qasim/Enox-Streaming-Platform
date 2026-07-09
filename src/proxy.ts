import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";

export default auth((req) => {
  const { pathname } = req.nextUrl;
  const isLoggedIn = Boolean(req.auth?.user);

  const protectedRoutes = ["/profile", "/favorites", "/history", "/watch-later", "/settings"];
  const adminRoutes = ["/admin"];

  if (adminRoutes.some((route) => pathname.startsWith(route))) {
    if (!isLoggedIn) {
      return NextResponse.redirect(new URL("/login", req.url));
    }
    if (!req.auth?.user?.isAdmin) {
      return NextResponse.redirect(new URL("/", req.url));
    }
  }

  if (protectedRoutes.some((route) => pathname.startsWith(route))) {
    if (!isLoggedIn) {
      return NextResponse.redirect(new URL("/login", req.url));
    }
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/profile/:path*", "/favorites/:path*", "/history/:path*", "/watch-later/:path*", "/settings/:path*", "/admin/:path*"],
};
