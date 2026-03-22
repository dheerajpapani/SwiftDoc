import { fetchAuthSession } from 'aws-amplify/auth';

/**
 * Centralized API utility for SwiftDoc
 * Automatically handles auth headers and common response patterns.
 */
export async function apiFetch(endpoint: string, options: RequestInit = {}) {
    try {
        const session = await fetchAuthSession();
        const userEmail = session.tokens?.idToken?.payload?.email as string;

        const defaultHeaders: Record<string, string> = {
            'Content-Type': 'application/json',
        };

        if (userEmail) {
            defaultHeaders['x-user-email'] = userEmail;
        }

        const response = await fetch(endpoint, {
            ...options,
            headers: {
                ...defaultHeaders,
                ...options.headers,
            },
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw {
                status: response.status,
                message: errorData.error || 'Server request failed',
                data: errorData
            };
        }

        return await response.json();
    } catch (error: any) {
        console.error(`API Error [${endpoint}]:`, error);
        throw error;
    }
}
