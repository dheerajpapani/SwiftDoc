import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export default function proxy(request: NextRequest) {
    const origin = request.headers.get('origin') || '';

    // Strict CORS: Only allow localhost during dev, or the specific production domain.
    const allowedOrigins = process.env.NODE_ENV === 'development'
        ? ['http://localhost:3000', 'http://127.0.0.1:3000']
        : [process.env.NEXT_PUBLIC_APP_URL || 'https://swiftdoc.com'];

    const response = NextResponse.next();

    // Check if the current origin is allowed
    if (allowedOrigins.includes(origin) || !origin) {
        response.headers.set('Access-Control-Allow-Origin', origin || '*');
    } else {
        // Soft block: If origin is unknown/external in production, enforce strict origin
        response.headers.set('Access-Control-Allow-Origin', allowedOrigins[0]);
    }

    response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization, x-user-email');
    response.headers.set('Access-Control-Max-Age', '86400');

    // Handle OPTIONS requests (preflight)
    if (request.method === 'OPTIONS') {
        return new NextResponse(null, {
            status: 204,
            headers: response.headers
        });
    }

    return response;
}

// Ensure middleware only fires on API routes
export const config = {
    matcher: '/api/:path*',
};
