import { NextRequest, NextResponse } from 'next/server';
import { generateContent, GenerationPayload } from '@/lib/ai-engine';
import { withRateLimit } from '@/lib/withRateLimit';
import { ddbDocClient } from '@/lib/dynamodb';
import { GetCommand, QueryCommand } from '@aws-sdk/lib-dynamodb';
import { logAudit } from '@/lib/audit';

const TABLE_NAME = process.env.DYNAMODB_TABLE_NAME || 'SwiftDoc-Data';

export const POST = withRateLimit(async (request: NextRequest) => {
    const email = request.headers.get('x-user-email');
    if (!email) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    try {
        const body = await request.json();
        const { topic, tone, audience, writingStyle, docType, action, targetTone, contentToRewrite } = body;

        // 1. Fetch User Settings for AI Key & Model
        const { Item: userSettings } = await ddbDocClient.send(new GetCommand({
            TableName: TABLE_NAME,
            Key: {
                pk: `USER#${email}`,
                sk: 'METADATA'
            }
        }));

        // 1.5 Fetch Last 5 Projects for RAG Context
        const { Items: userProjects } = await ddbDocClient.send(new QueryCommand({
            TableName: TABLE_NAME,
            KeyConditionExpression: 'pk = :pk AND begins_with(sk, :prefix)',
            ExpressionAttributeValues: {
                ':pk': `USER#${email}`,
                ':prefix': 'PROJECT#'
            }
        }));

        const recentProjects = (userProjects || [])
            .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
            .slice(0, 5)
            .map(p => ({
                topic: p.topic || p.title,
                type: p.docType,
                summaryPreview: p.markdown ? p.markdown.substring(0, 150) + '...' : 'No content yet.'
            }));

        const pastProjectsContext = recentProjects.length > 0 ? JSON.stringify(recentProjects) : undefined;

        // 2. Decrypt the AI key if it exists
        let decryptedKey = userSettings?.aiKey;
        if (decryptedKey && decryptedKey.length > 20) {
            // Only attempt decryption if it doesn't look like a standard raw key (sk-...)
            // or if we suspect it's Base64 ciphertext from KMS
            if (!decryptedKey.startsWith('sk-')) {
                const { decryptData } = await import('@/lib/kms');
                try {
                    decryptedKey = await decryptData(decryptedKey);
                } catch (err) {
                    console.error('KMS Decryption failed in generation flow:', err);
                    // Fallback: If decryption fails, we assume it's either an invalid key 
                    // or a malformed encrypted string. We'll let the AI engine handle the fallout.
                }
            }
        }

        const payload: GenerationPayload = {
            topic,
            tone: tone || 'Default',
            audience: audience || 'Default',
            writingStyle: writingStyle || 'Default',
            docType: docType || 'doc',
            action,
            targetTone,
            contentToRewrite,
            aiKey: decryptedKey,
            selectedModel: userSettings?.selectedModel,
            pastProjectsContext
        };

        // 2. Generate Content via Self-Healing Engine
        const result = await generateContent(payload);

        logAudit({
            userId: email,
            action: 'AI_GENERATION',
            status: 'SUCCESS',
            metadata: { topic: payload.topic, action: payload.action, model: payload.selectedModel || 'Default' }
        });

        return NextResponse.json(result);
    } catch (error: any) {
        console.error('Generation Error:', error);

        // Ensure error is serializable and not empty
        const errorMessage = error?.message || (typeof error === 'string' ? error : 'An unexpected generation error occurred');
        const errorType = error?.name || error?.code || 'GEN_ERROR';

        return NextResponse.json({
            error: 'Failed to generate content',
            details: errorMessage,
            type: errorType
        }, { status: 500 });
    }
}, 'generate');
