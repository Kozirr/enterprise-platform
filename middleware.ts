import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifyAccessToken } from "./lib/auth";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Public paths that don't require authentication
  const publicPaths = ["/", "/login", "/register", "/products", "/api/auth/login", "/api/auth/register"];
  if (publicPaths.includes(pathname)) {
    return NextResponse.next();
  }

  // Public API routes
  if (
    pathname.startsWith("/api/auth/") ||
    pathname.startsWith("/api/products") ||
    pathname === "/api/categories"
  ) {
    return NextResponse.next();
  }

  // Verify token for protected routes
  const token = request.cookies.get("accessToken")?.value;

  if (!token) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.redirect(new URL("/login", request.url));
  }

  try {
    verifyAccessToken(token);
    return NextResponse.next();
  } catch {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.redirect(new URL("/login", request.url));
  }
}

export const config = {
  matcher: ["/dashboard/:path*", "/api/:path*", "/checkout"],
};
