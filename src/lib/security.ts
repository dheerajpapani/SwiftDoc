import DOMPurify from 'isomorphic-dompurify';
import validator from 'validator';

export interface SanitizeOptions {
    allowedTags?: string[];
    allowedAttributes?: string[];
    isBoolean?: boolean;
}

/**
 * Sanitizes an input string to prevent XSS attacks.
 * Defaults to very strict plain text if no options are passed.
 */
export function sanitizeInput(input: string, options?: SanitizeOptions): string {
    if (!input || typeof input !== 'string') return '';

    // If we only want to strip XSS but maintain markdown/html for the studio:
    // We allow basic elements structure. Otherwise we strip all HTML.
    const cleanHTML = DOMPurify.sanitize(input, {
        ALLOWED_TAGS: options?.allowedTags || [], // Empty array strips all HTML
        ALLOWED_ATTR: options?.allowedAttributes || [],
    });

    // Escape entities (trim)
    return validator.trim(validator.escape(cleanHTML));
}

/**
 * Validates and sanitizes email input safely
 */
export function sanitizeEmail(email: string): string | null {
    if (!email || typeof email !== 'string') return null;
    const cleanEmail = validator.normalizeEmail(email.trim());
    return cleanEmail && validator.isEmail(cleanEmail) ? cleanEmail : null;
}

/**
 * Specifically for AI JSON responses, avoids wiping necessary structure
 * but strips script injection attempts.
 */
export function sanitizeMarkdown(markdown: string): string {
    if (!markdown) return '';

    return DOMPurify.sanitize(markdown, {
        // We only allow safe formatting tags to pass through, no scripts or objects
        ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'a', 'p', 'br', 'ul', 'ol', 'li', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'blockquote', 'code', 'pre', 'span'],
        ALLOWED_ATTR: ['href', 'target', 'class'],
        ALLOW_DATA_ATTR: false
    });
}
