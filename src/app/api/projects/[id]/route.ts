import { NextRequest, NextResponse } from 'next/server';
import { withRateLimit } from '@/lib/withRateLimit';
import { ddbDocClient, TABLE_NAME } from '@/lib/dynamodb';
import { GetCommand, UpdateCommand, DeleteCommand } from '@aws-sdk/lib-dynamodb';
import { sanitizeInput, sanitizeMarkdown } from '@/lib/security';
import { logAudit } from '@/lib/audit';

/**
 * GET /api/projects/[id]
 * Fetch single project detail
 */
export const GET = withRateLimit(async (
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) => {
    const { id } = await params;
    const email = request.headers.get('x-user-email');
    if (!email) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    try {
        const { Item } = await ddbDocClient.send(new GetCommand({
            TableName: TABLE_NAME,
            Key: {
                pk: `USER#${email}`,
                sk: `PROJECT#${id}`
            }
        }));

        if (!Item) return NextResponse.json({ error: 'Project not found' }, { status: 404 });

        return NextResponse.json(Item);
    } catch (error) {
        return NextResponse.json({ error: 'Internal Error' }, { status: 500 });
    }
});

/**
 * PUT /api/projects/[id]
 * Updates project content with Optimistic Concurrency Control (OCC)
 */
export const PUT = withRateLimit(async (
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) => {
    const { id } = await params;
    const email = request.headers.get('x-user-email');
    if (!email) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    try {
        const body = await request.json();

        // Deep Sanitize
        const markdown = sanitizeMarkdown(body.markdown || '');
        const title = sanitizeInput(body.title || 'Untitled Project');
        const expectedVersion = body.expectedVersion;
        const sections = body.sections ? body.sections.map((s: any) => ({ ...s, content: sanitizeMarkdown(s.content || ''), title: sanitizeInput(s.title || '') })) : [];

        const updateExpression = 'SET #m = :m, #s = :s, #t = :t, #v = #v + :inc, #ua = :ua';
        const conditionExpression = 'attribute_exists(pk) AND attribute_exists(sk) AND #v = :ev';

        const { Attributes } = await ddbDocClient.send(new UpdateCommand({
            TableName: TABLE_NAME,
            Key: {
                pk: `USER#${email}`,
                sk: `PROJECT#${id}`
            },
            UpdateExpression: updateExpression,
            ConditionExpression: conditionExpression,
            ExpressionAttributeNames: {
                '#m': 'markdown',
                '#s': 'sections',
                '#t': 'title',
                '#v': 'version',
                '#ua': 'updatedAt'
            },
            ExpressionAttributeValues: {
                ':m': markdown || '',
                ':s': sections || [],
                ':t': title || 'Untitled Project',
                ':inc': 1,
                ':ev': expectedVersion || 0,
                ':ua': new Date().toISOString()
            },
            ReturnValues: 'ALL_NEW'
        }));

        logAudit({ userId: email, action: 'PROJECT_UPDATE', resourceId: id, status: 'SUCCESS' });
        return NextResponse.json(Attributes);
    } catch (error: any) {
        console.error('OCC Update Error:', error);
        if (error.name === 'ConditionalCheckFailedException') {
            return NextResponse.json({ error: 'Conflict: Version mismatch' }, { status: 409 });
        }
        return NextResponse.json({ error: 'Update failed' }, { status: 500 });
    }
});

/**
 * DELETE /api/projects/[id]
 */
export const DELETE = withRateLimit(async (
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) => {
    const { id } = await params;
    const email = request.headers.get('x-user-email');
    if (!email) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    try {
        await ddbDocClient.send(new DeleteCommand({
            TableName: TABLE_NAME,
            Key: {
                pk: `USER#${email}`,
                sk: `PROJECT#${id}`
            }
        }));

        logAudit({ userId: email, action: 'PROJECT_DELETE', resourceId: id, status: 'SUCCESS' });
        return NextResponse.json({ message: 'Deleted successfully' });
    } catch (error) {
        return NextResponse.json({ error: 'Delete failed' }, { status: 500 });
    }
});
