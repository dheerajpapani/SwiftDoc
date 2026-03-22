export function validateEnv() {
    const requiredEnvVars = [
        'NEXT_PUBLIC_AWS_REGION',
        'NEXT_PUBLIC_AWS_USER_POOL_ID',
        'NEXT_PUBLIC_AWS_USER_POOL_WEB_CLIENT_ID',
        'UPSTASH_REDIS_REST_URL',
        'UPSTASH_REDIS_REST_TOKEN',
        'DYNAMODB_TABLE_NAME'
    ];

    const missingVars = requiredEnvVars.filter(
        (envVar) => !process.env[envVar]
    );

    if (missingVars.length > 0) {
        throw new Error(`❌ Invalid environment variables. Missing: ${missingVars.join(', ')}`);
    }

    // Only validate secret keys server-side
    if (typeof window === 'undefined') {
        const requiredServerVars = [
            'AWS_ACCESS_KEY_ID',
            'AWS_SECRET_ACCESS_KEY',
            'AWS_KMS_KEY_ID',
            'S3_BUCKET_NAME'
        ];

        const missingServerVars = requiredServerVars.filter(
            (envVar) => !process.env[envVar]
        );

        if (missingServerVars.length > 0) {
            throw new Error(`❌ Missing required server-side environment variables: ${missingServerVars.join(', ')}`);
        }
    }
}
