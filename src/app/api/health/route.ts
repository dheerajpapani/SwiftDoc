import { NextResponse } from 'next/server';
import { ddbDocClient } from '@/lib/dynamodb';
import { ListTablesCommand } from '@aws-sdk/client-dynamodb';

export const dynamic = 'force-dynamic';

export async function GET() {
    try {
        // Lightweight ping to keep the Lambda and DynamoDB connection pool warm
        await ddbDocClient.send(new ListTablesCommand({ Limit: 1 }));

        return NextResponse.json({
            status: 'ok',
            message: 'Lambda and DB connection are warm.',
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        return NextResponse.json({
            status: 'error',
            message: 'Failed to warm connection pool.'
        }, { status: 500 });
    }
}
