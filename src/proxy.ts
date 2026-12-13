import { NextRequest, NextResponse } from 'next/server'
import { getToken } from 'next-auth/jwt'

async function handler(req: NextRequest) {
  const { pathname } = req.nextUrl

  // Allow framework assets and public files to load during maintenance.
  if (
    pathname.startsWith('/_next/') ||
    pathname.startsWith('/images/') ||
    pathname === '/nwu-soccer-logo.svg' ||
    pathname === '/favicon.ico' ||
    pathname === '/manifest.json' ||
    /\.(?:svg|png|jpg|jpeg|webp|gif|ico|css|js|woff2?)$/i.test(pathname)
  ) {
    return NextResponse.next()
  }

  // Temporary site-wide shutdown. Toggle MAINTENANCE_MODE in Vercel.
  if (process.env.MAINTENANCE_MODE === 'true') {
    if (pathname.startsWith('/api/')) {
      return NextResponse.json(
        { error: 'System shut down, contact system administrator.' },
        { status: 503 }
      )
    }

    if (pathname === '/system-shutdown') {
      return NextResponse.next()
    }

    return NextResponse.rewrite(new URL('/system-shutdown', req.url))
  }

  // API routes enforce their own authentication during normal operation.
  if (pathname.startsWith('/api/')) {
    return NextResponse.next()
  }

  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET })
  const isLoggedIn = !!token

  if (pathname === '/') {
    return NextResponse.redirect(new URL(isLoggedIn ? '/dashboard' : '/login', req.url))
  }

  if (isLoggedIn && pathname === '/login') {
    return NextResponse.redirect(new URL('/dashboard', req.url))
  }

  if (!isLoggedIn && pathname !== '/login') {
    const url = new URL('/login', req.url)
    url.searchParams.set('callbackUrl', pathname)
    return NextResponse.redirect(url)
  }

  return NextResponse.next()
}

export default handler
export const middleware = handler
export const proxy = handler

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|images/|manifest.json).*)'],
}
