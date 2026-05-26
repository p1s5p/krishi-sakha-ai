import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function proxy(request: NextRequest) {
  // Check if trying to access admin routes (excluding login)
  if (request.nextUrl.pathname.startsWith('/ks-management') && !request.nextUrl.pathname.startsWith('/ks-management/login')) {
    
    const token = request.cookies.get('admin_token')?.value;

    if (!token) {
      // No token found, redirect to login
      return NextResponse.redirect(new URL('/ks-management/login', request.url));
    }

    try {
      // Simple base64 decoding of JWT payload (Edge runtime compatible)
      const payloadBase64 = token.split('.')[1];
      const payloadStr = atob(payloadBase64.replace(/-/g, '+').replace(/_/g, '/'));
      const payload = JSON.parse(payloadStr);

      // Verify Admin Role
      if (payload.role !== 'admin') {
        // Not an admin, reject
        const url = new URL('/ks-management/login', request.url);
        url.searchParams.set('error', 'unauthorized');
        return NextResponse.redirect(url);
      }
      
      // Check expiration
      if (payload.exp && payload.exp * 1000 < Date.now()) {
        const url = new URL('/ks-management/login', request.url);
        url.searchParams.set('error', 'expired');
        return NextResponse.redirect(url);
      }
      
    } catch (e) {
      // Invalid token format
      return NextResponse.redirect(new URL('/ks-management/login', request.url));
    }
  }

  // Add security headers to all responses
  const response = NextResponse.next();
  response.headers.set('X-XSS-Protection', '1; mode=block');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  
  return response;
}

export const config = {
  matcher: ['/ks-management/:path*'],
};
