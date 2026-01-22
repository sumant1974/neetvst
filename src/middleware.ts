import { NextRequest, NextResponse } from 'next/server'
import { tokenValidation } from '../services/token-validation-service';

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname
  const isPublicPath = path === '/' || path === '/form' || path === '/success'

  const token = request.cookies.get('auth-token')?.value || ''

  const tokenData = await tokenValidation.validateToken(token);
  console.log('payload::', tokenData?.payload)
  
  // Redirect to home if not authenticated and trying to access protected routes
  if (!isPublicPath && !tokenData?.isValid) {
    return NextResponse.redirect(new URL('/', request.nextUrl))
  }

  const userRole = tokenData?.payload?.role;

  // Admin route protection - only allow admin users
  if (path.startsWith('/admin/') && userRole !== 'admin') {
    return NextResponse.redirect(new URL('/', request.nextUrl));
  }

  return NextResponse.next()
}

 
// See "Matching Paths" below to learn more
export const config = {
  matcher: [
    // Test system routes (Redis-based)
    '/_test/exam/:path*',
    '/_test/instructions/:path*',
    '/_test/odsic',
    '/_test/dashboard',
    
    // Main application routes (Redis-based)
    '/dashboard',
    '/test',
    '/welcome',
    '/baseline/answers',
    
    // Admin routes (Redis-based)
    '/admin/dashboard/:path*',
    '/admin/attempts/:path*',
    '/admin/reports/:path*',
    '/admin/results/:path*'
  ]
}