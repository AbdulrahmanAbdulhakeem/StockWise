import { NextResponse, type NextRequest } from "next/server";

const SESSION_COOKIE_SUFFIX = /better-auth\.session_token$/;

const hasSessionCookie = (request: NextRequest) =>
  request.cookies
    .getAll()
    .some((cookie) => SESSION_COOKIE_SUFFIX.test(cookie.name));

/**
 * Optimistic early redirect only. Cookie presence is never treated as proof of
 * authentication: every protected layout still validates the session with
 * Better Auth on the server.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // /login and /register are validated authoritatively by the (auth) layout.
  if (pathname === "/login" || pathname === "/register") {
    return NextResponse.next();
  }

  if (!hasSessionCookie(request)) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/",
    "/products/:path*",
    "/product/:path*",
    "/inventory/:path*",
    "/sales/:path*",
    "/reports/:path*",
    "/settings/:path*",
    "/login",
    "/register",
  ],
};
