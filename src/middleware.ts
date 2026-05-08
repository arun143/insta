import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const token = request.cookies.get("Snapta_auth_token")?.value;
  const { pathname } = request.nextUrl;

  const isPublicRoute =
    pathname === "/SignIn" || pathname === "/Signup" 
  if (!token && !isPublicRoute) {
    return NextResponse.redirect(new URL("/SignIn", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|assets|favicon.ico).*)"],
};
