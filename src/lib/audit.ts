/**
 * Audit Logging Utility
 * Writes structured logs for security/compliance monitoring to standard out (CloudWatch)
 */

type AuditAction =
    | 'USER_SIGN_IN'
    | 'USER_SIGN_OUT'
    | 'PROJECT_CREATE'
    | 'PROJECT_UPDATE'
    | 'PROJECT_DELETE'
    | 'DOCUMENT_EXPORT'
    | 'AI_GENERATION'
    | 'RATE_LIMIT_EXCEEDED'
    | 'SECURITY_EVENT';

interface AuditEvent {
    userId: string | 'System';
    action: AuditAction;
    resourceId?: string;
    metadata?: Record<string, any>;
    status: 'SUCCESS' | 'FAILURE' | 'WARNING';
}

export function logAudit(event: AuditEvent) {
    const timestamp = new Date().toISOString();
    const logEntry = {
        timestamp,
        level: event.status === 'FAILURE' ? 'ERROR' : event.status === 'WARNING' ? 'WARN' : 'INFO',
        type: 'AUDIT',
        ...event,
        // Ensure sensitive data is never logged
        metadata: cleanMetadata(event.metadata)
    };

    // Output structured JSON for CloudWatch / Datadog to ingest seamlessly
    console.log(JSON.stringify(logEntry));
}

function cleanMetadata(metadata?: Record<string, any>): Record<string, any> | undefined {
    if (!metadata) return undefined;

    const sanitized = { ...metadata };

    // Hardcoded scrub checks
    const sensitiveKeys = ['password', 'token', 'key', 'secret', 'aiKey', 'cipher'];

    for (const [key, value] of Object.entries(sanitized)) {
        if (sensitiveKeys.some(sk => key.toLowerCase().includes(sk))) {
            sanitized[key] = '[REDACTED]';
        } else if (typeof value === 'object') {
            sanitized[key] = cleanMetadata(value);
        }
    }

    return sanitized;
}
