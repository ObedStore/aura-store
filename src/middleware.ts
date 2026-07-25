import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";

export default auth((req) => {
  const isLoggedIn = !!req.auth;
  const isAdmin = (req.auth?.user as any)?.role === "ADMIN";
  const { pathname } = req.nextUrl;

  // Protected routes
  const protectedPaths = [
    "/dashboard",
    "/cart",
    "/wishlist",
    "/checkout",
  ];

  const isProtected = protectedPaths.some((path) =>
    pathname.startsWith(path)
  );

  // Admin only routes
  const adminPaths = ["/admin"];
  const isAdminPath = adminPaths.some((path) => pathname.startsWith(path));

  // Auth pages (login/register) - redirect to dashboard if already logged in
  const authPaths = ["/auth/login", "/auth/register"];
  const isAuthPath = authPaths.some((path) => pathname.startsWith(path));

  if (isAdminPath && !isAdmin) {
    return NextResponse.redirect(new URL("/", req.url));
  }

  if (isProtected && !isLoggedIn) {
    return NextResponse.redirect(new URL("/auth/login", req.url));
  }

  if (isAuthPath && isLoggedIn) {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  return NextResponse.next();
});

export const config = {
  runtime: "nodejs",
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|images|icons).*)",
  ],
};

