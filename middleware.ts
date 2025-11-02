/**
 * Next.js Middleware
 * Handles authentication, CSRF protection, and security headers
 */

import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

// Define protected route patterns
const protectedRoutes = ["/dashboard", "/settings", "/analytics"];
const authRoutes = ["/login", "/signup"];

export async function middleware(request: NextRequest) {
  // Update Supabase session
  const { supabaseResponse, user } = await updateSession(request);

  const { pathname } = request.nextUrl;

  // Extract gym slug from path (format: /[gym_slug]/...)
  const pathParts = pathname.split("/").filter(Boolean);
  const isGymRoute = pathParts.length > 0 && !authRoutes.some((route) => pathname.startsWith(route));
  const gymSlug = isGymRoute ? pathParts[0] : null;

  // Check if current path is protected
  const isProtectedRoute = protectedRoutes.some((route) =>
    pathname.includes(route)
  );

  // Redirect to login if accessing protected route without auth
  if (isProtectedRoute && !user) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirectTo", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Redirect to dashboard if authenticated user tries to access auth pages
  if (authRoutes.some((route) => pathname.startsWith(route)) && user) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  // Add security headers
  const response = supabaseResponse;

  // CSRF protection - add token to response
  if (!request.cookies.get("csrf_token")) {
    const csrfToken = crypto.randomUUID();
    response.cookies.set("csrf_token", csrfToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 60 * 60 * 24, // 24 hours
    });
  }

  // Add tenant context if gym route
  if (gymSlug) {
    response.headers.set("X-Gym-Slug", gymSlug);
  }

  // Security headers (additional to next.config.ts)
  response.headers.set(
    "Strict-Transport-Security",
    "max-age=31536000; includeSubDomains"
  );

  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public files (public folder)
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
