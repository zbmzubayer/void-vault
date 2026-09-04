import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import { ENV_PRIVATE } from "@/config/env-private";
import type { AuthSessionResponseDto } from "@/types/client";

const PROTECTED_ROUTES = ["/vault"];
const AUTH_ROUTES = ["/login", "/register"];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const hasAccessToken = request.cookies.has("access");
  const hasRefreshToken = request.cookies.has("refresh");

  if (AUTH_ROUTES.includes(pathname)) {
    if (hasRefreshToken) {
      return NextResponse.redirect(new URL("/vault", request.url));
    } else return NextResponse.next();
  }

  if (PROTECTED_ROUTES.some((route) => pathname.startsWith(route)) && !hasRefreshToken) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  if (!hasAccessToken && hasRefreshToken) {
    const refreshToken = request.cookies.get("refresh")?.value;
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/auth/refresh`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: `refresh=${refreshToken}`,
      },
    });

    if (!res.ok) {
      const response = NextResponse.redirect(new URL("/", request.url));
      response.cookies.delete({ name: "access", domain: ENV_PRIVATE.AUTH_COOKIE_DOMAIN });
      response.cookies.delete({ name: "refresh", domain: ENV_PRIVATE.AUTH_COOKIE_DOMAIN });
      return response;
    }

    const data: AuthSessionResponseDto = await res.json();
    const newAccessToken = data.accessToken;

    const requestHeaders = new Headers(request.headers);
    requestHeaders.set("Cookie", `access=${newAccessToken}`);

    const response = NextResponse.next({ headers: requestHeaders });

    for (const cookie of res.headers.getSetCookie()) {
      response.headers.append("Set-Cookie", cookie);
    }
    return response;
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    // Always run for API routes
    "/(api|trpc)(.*)",
  ],
};
