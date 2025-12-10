import { NextRequest, NextResponse } from 'next/server';

export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;

  const token = request.cookies.get('Snapta_auth_token')?.value;

  const isPublic = path === '/SignIn' || path.startsWith('/_next');

  // Block all routes if not logged in
  if (!token && !isPublic) {
    return NextResponse.redirect(new URL('/SignIn', request.url));
  }

  return NextResponse.next();
}
