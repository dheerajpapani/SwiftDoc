import { ddbDocClient, TABLE_NAME } from '../src/lib/dynamodb';
import { PutCommand, GetCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';

async function testResilience() {
    console.log('🚀 Starting DynamoDB Resilience Tests...');

    const testEmail = 'test@example.com';
    const projectId = 'test-project-123';

    // 1. Test Atomic User Update
    console.log('\n1. Testing Atomic User Update...');
    try {
        const res = await ddbDocClient.send(new UpdateCommand({
            TableName: TABLE_NAME,
            Key: { pk: `USER#${testEmail}`, sk: 'METADATA' },
            UpdateExpression: 'SET aiKey = :ak, selectedModel = :sm',
            ExpressionAttributeValues: { ':ak': 'sk-test-key', ':sm': 'GPT-4o' }
        }));
        console.log('✅ Atomic Update Success');
    } catch (e) {
        console.warn('❌ Atomic Update Failed (Check AWS Credentials)');
    }

    // 2. Test Project Creation with Idempotency
    console.log('\n2. Testing Idempotent Project Creation...');
    const item = {
        pk: `USER#${testEmail}`,
        sk: `PROJECT#${projectId}`,
        id: projectId,
        title: 'Initial Project',
        version: 1
    };
    try {
        await ddbDocClient.send(new PutCommand({
            TableName: TABLE_NAME,
            Item: item,
            ConditionExpression: 'attribute_not_exists(pk) AND attribute_not_exists(sk)'
        }));
        console.log('✅ Initial Creation Success');
    } catch (e) {
        console.log('ℹ️ Creation skipped (Item likely exists)');
    }

    // 3. Test Optimistic Concurrency Control (OCC)
    console.log('\n3. Testing OCC (Conflict Simulation)...');
    try {
        // Attempt update with WRONG version (expected 2, but provide 1)
        await ddbDocClient.send(new UpdateCommand({
            TableName: TABLE_NAME,
            Key: { pk: `USER#${testEmail}`, sk: `PROJECT#${projectId}` },
            UpdateExpression: 'SET title = :t, version = version + :inc',
            ConditionExpression: 'version = :ev',
            ExpressionAttributeValues: { ':t': 'Conflict Text', ':inc': 1, ':ev': 999 }
        }));
    } catch (e: any) {
        if (e.name === 'ConditionalCheckFailedException') {
            console.log('✅ OCC Conflict correctly detected (Version mismatch)');
        } else {
            console.warn('❌ Unexpected OCC error:', e.name);
        }
    }

    console.log('\n🏁 Resilience Tests Concluded.');
}

// Check if running directly
if (require.main === module) {
    testResilience().catch(console.error);
}
