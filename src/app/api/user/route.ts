import { NextRequest, NextResponse } from 'next/server';
import { withRateLimit } from '@/lib/withRateLimit';
import { ddbDocClient, TABLE_NAME } from '@/lib/dynamodb';
import { GetCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import { encryptData } from '@/lib/kms';
import { sanitizeInput } from '@/lib/security';
import { logAudit } from '@/lib/audit';

/**
 * GET /api/user
 * Fetches user metadata and settings from DynamoDB
 */
export const GET = withRateLimit(async (request: NextRequest) => {
    const email = request.headers.get('x-user-email');

    if (!email) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const { Item } = await ddbDocClient.send(new GetCommand({
            TableName: TABLE_NAME,
            Key: {
                pk: `USER#${email}`,
                sk: 'METADATA'
            }
        }));

        if (!Item) {
            // AUTO-HEALING: Create default user metadata if missing
            logAudit({ userId: email, action: 'SECURITY_EVENT', status: 'SUCCESS', metadata: { event: 'Initialized User Profile' } });
            const defaultItem = {
                pk: `USER#${email}`,
                sk: 'METADATA',
                name: email.split('@')[0] || 'User',
                aiKey: '',
                selectedModel: 'Default',
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            };

            await ddbDocClient.send(new UpdateCommand({
                TableName: TABLE_NAME,
                Key: { pk: defaultItem.pk, sk: defaultItem.sk },
                UpdateExpression: 'SET #name = :n, aiKey = :ak, selectedModel = :sm, createdAt = :ca, updatedAt = :ua',
                ExpressionAttributeNames: { '#name': 'name' },
                ExpressionAttributeValues: {
                    ':n': defaultItem.name,
                    ':ak': defaultItem.aiKey,
                    ':sm': defaultItem.selectedModel,
                    ':ca': defaultItem.createdAt,
                    ':ua': defaultItem.updatedAt
                }
            }));

            return NextResponse.json({ ...defaultItem, aiKeyStatus: 'EMPTY' });
        }

        // Shadow Key Pattern: Never return the actual key (even encrypted)
        const responseData = { ...Item };
        if (responseData.aiKey) {
            responseData.aiKeyStatus = 'SET';
            responseData.aiKey = '••••••••••••••••'; // UI Mask
        } else {
            responseData.aiKeyStatus = 'EMPTY';
            responseData.aiKey = '';
        }

        return NextResponse.json(responseData);
    } catch (error) {
        console.error('DynamoDB Get Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
});

/**
 * PUT /api/user
 * Updates AI Key and Preferred Model atomically
 */
export const PUT = withRateLimit(async (request: NextRequest) => {
    const email = request.headers.get('x-user-email');
    if (!email) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    try {
        const body = await request.json();
        const aiKey = body.aiKey; // Encrypted anyway
        const selectedModel = sanitizeInput(body.selectedModel);
        const name = sanitizeInput(body.name);

        // Determine if we should update the key
        let shouldUpdateKey = false;
        let finalAiKey = '';

        if (aiKey && aiKey !== '••••••••••••••••' && !aiKey.includes('[ENCRYPTED]')) {
            shouldUpdateKey = true;
            try {
                finalAiKey = await encryptData(aiKey);
            } catch (kmsError: any) {
                console.error('KMS Encryption Error:', kmsError);
                return NextResponse.json({
                    error: 'Security Configuration Error',
                    details: 'Failed to encrypt API key.'
                }, { status: 500 });
            }
        }

        // Build Update Expression dynamically to avoid overwriting the key if not provided
        let updateExpression = 'SET #name = :n, selectedModel = :sm, updatedAt = :ua';
        const expressionAttributeNames: any = { '#name': 'name' };
        const expressionAttributeValues: any = {
            ':n': name || 'User',
            ':sm': selectedModel || 'Default',
            ':ua': new Date().toISOString()
        };

        if (shouldUpdateKey) {
            updateExpression += ', aiKey = :ak';
            expressionAttributeValues[':ak'] = finalAiKey;
        } else if (aiKey === '') {
            // Explicitly clearing the key
            updateExpression += ', aiKey = :ak';
            expressionAttributeValues[':ak'] = '';
        }

        const { Attributes } = await ddbDocClient.send(new UpdateCommand({
            TableName: TABLE_NAME,
            Key: {
                pk: `USER#${email}`,
                sk: 'METADATA'
            },
            UpdateExpression: updateExpression,
            ExpressionAttributeNames: expressionAttributeNames,
            ExpressionAttributeValues: expressionAttributeValues,
            ReturnValues: 'ALL_NEW'
        }));

        return NextResponse.json(Attributes);
    } catch (error) {
        console.error('DynamoDB Update Error:', error);
        return NextResponse.json({ error: 'Failed to update settings' }, { status: 500 });
    }
});
