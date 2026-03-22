import { NextRequest, NextResponse } from 'next/server';
import { withRateLimit } from '@/lib/withRateLimit';
import { ddbDocClient, TABLE_NAME } from '@/lib/dynamodb';
import { PutCommand, QueryCommand } from '@aws-sdk/lib-dynamodb';
import { v4 as uuidv4 } from 'uuid';
import { sanitizeInput, sanitizeMarkdown } from '@/lib/security';
import { logAudit } from '@/lib/audit';

/**
 * GET /api/projects
 * Lists all projects for a user using pagination
 */
export const GET = withRateLimit(async (request: NextRequest) => {
    const email = request.headers.get('x-user-email');
    if (!email) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const cursor = searchParams.get('cursor');
    const limit = parseInt(searchParams.get('limit') || '20');

    try {
        const { Items, LastEvaluatedKey } = await ddbDocClient.send(new QueryCommand({
            TableName: TABLE_NAME,
            KeyConditionExpression: 'pk = :pk AND begins_with(sk, :sk_prefix)',
            ExpressionAttributeValues: {
                ':pk': `USER#${email}`,
                ':sk_prefix': 'PROJECT#'
            },
            Limit: limit,
            ExclusiveStartKey: cursor ? JSON.parse(Buffer.from(cursor, 'base64').toString()) : undefined
        }));

        return NextResponse.json({
            items: Items || [],
            nextCursor: LastEvaluatedKey ? Buffer.from(JSON.stringify(LastEvaluatedKey)).toString('base64') : null
        });
    } catch (error) {
        console.error('DynamoDB Query Error:', error);
    }
});

/**
 * POST /api/projects
 * Creates a new project shell
 */
export const POST = withRateLimit(async (request: NextRequest) => {
    const email = request.headers.get('x-user-email');
    if (!email) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    try {
        const body = await request.json();
        const projectId = uuidv4();
        const now = new Date().toISOString();

        const newProject = {
            pk: `USER#${email}`,
            sk: `PROJECT#${projectId}`,
            type: 'PROJECT',
            id: projectId,
            email,
            title: sanitizeInput(body.title || 'Untitled Project'),
            domain: sanitizeInput(body.domain || ''),
            tone: sanitizeInput(body.tone || 'Default'),
            audience: sanitizeInput(body.audience || 'Default'),
            writingStyle: sanitizeInput(body.writingStyle || 'Default'),
            docType: sanitizeInput(body.docType || 'doc'),
            markdown: sanitizeMarkdown(body.markdown || ''),
            sections: body.sections ? body.sections.map((s: any) => ({ ...s, content: sanitizeMarkdown(s.content || ''), title: sanitizeInput(s.title || '') })) : [],
            version: 1,
            createdAt: now,
            updatedAt: now
        };

        // Item size check (400KB limit)
        const size = Buffer.byteLength(JSON.stringify(newProject));
        if (size > 400000) {
            return NextResponse.json({ error: 'Project payload too large' }, { status: 413 });
        }

        await ddbDocClient.send(new PutCommand({
            TableName: TABLE_NAME,
            Item: newProject,
            ConditionExpression: 'attribute_not_exists(pk) AND attribute_not_exists(sk)'
        }));

        logAudit({
            userId: email,
            action: 'PROJECT_CREATE',
            resourceId: projectId,
            status: 'SUCCESS'
        });

        return NextResponse.json(newProject, { status: 201 });
    } catch (error) {
        console.error('DynamoDB Put Error:', error);
    }
});
