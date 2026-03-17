import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { getSessionFromRequest } from '@/lib/auth'

// Auth pages - redirect to dashboard if already logged in
const AUTH_PAGES = ['/login', '/register', '/forgot-password']

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Static files and public API routes — skip session check entirely
  if (
    pathname.startsWith('/_next/') ||
    pathname.startsWith('/uploads/') ||
    pathname === '/favicon.ico' ||
    pathname.startsWith('/api/auth/')
  ) {
    return NextResponse.next()
  }

  // Public landing pages — no session needed, but redirect if already authenticated
  const isPublicPage =
    pathname === '/' ||
    pathname === '/packages' ||
    AUTH_PAGES.some((p) => pathname === p || pathname.startsWith(p + '/'))

  if (isPublicPage) {
    // Only check session for auth pages (to redirect away)
    if (AUTH_PAGES.some((p) => pathname.startsWith(p))) {
      const session = await getSessionFromRequest(request)
      if (session) {
        return NextResponse.redirect(
          new URL(session.role === 'ADMIN' ? '/admin' : '/dashboard', request.url)
        )
      }
    }
    return NextResponse.next()
  }

  // All other routes require authentication
  const session = await getSessionFromRequest(request)

  if (!session) {
    const loginUrl = new URL('/login', request.url)
    loginUrl.searchParams.set('callbackUrl', pathname)
    return NextResponse.redirect(loginUrl)
  }

  // Admin routes require ADMIN role
  if (pathname.startsWith('/admin') || pathname.startsWith('/api/admin')) {
    if (session.role !== 'ADMIN') {
      return NextResponse.redirect(new URL('/dashboard', request.url))
    }
  }

  // If ADMIN visits customer dashboard, redirect to admin panel
  if (
    session.role === 'ADMIN' &&
    (pathname.startsWith('/dashboard') ||
      pathname.startsWith('/orders') ||
      pathname.startsWith('/support') ||
      pathname.startsWith('/profile'))
  ) {
    return NextResponse.redirect(new URL('/admin', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    /*
     * Match all paths except:
     * - _next/static (static files)
     * - _next/image (image optimization)
     * - favicon.ico
     */
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
}
