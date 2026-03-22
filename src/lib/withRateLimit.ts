import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit } from '@/lib/ratelimit';
import { logAudit } from '@/lib/audit';

type RouterHandler = (request: NextRequest, context: any) => any;

export function withRateLimit(handler: RouterHandler, type: 'core' | 'generate' = 'core') {
    return async (request: NextRequest, context: any) => {
        // 1. Skip rate limiter for internal health checks
        if (request.nextUrl.pathname.startsWith('/api/health')) {
            return handler(request, context);
        }

        // 2. Identify User
        const ip = request.headers.get('x-forwarded-for') || '127.0.0.1';
        const email = request.headers.get('x-user-email');
        const identifier = email || ip;

        // 3. Check Limit
        const { success, reset } = await checkRateLimit(identifier, type);

        if (!success) {
            console.warn(`Rate limit exceeded for [${identifier}] on endpoint [${request.nextUrl.pathname}]`);
            logAudit({
                userId: email || 'Unauthenticated',
                action: 'RATE_LIMIT_EXCEEDED',
                status: 'WARNING',
                metadata: { endpoint: request.nextUrl.pathname, ip }
            });
            return NextResponse.json(
                { error: 'Too many requests. Please try again later.' },
                {
                    status: 429,
                    headers: { 'Retry-After': Math.ceil((reset - Date.now()) / 1000).toString() }
                }
            );
        }

        // 4. Continue to originally mapped handler
        return handler(request, context);
    };
}
