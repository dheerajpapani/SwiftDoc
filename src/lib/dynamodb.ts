import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb";

/**
 * DynamoDB Single-Table Architecture & Indexing Strategy:
 * 
 * Main Table Index (PK: Partition Key, SK: Sort Key):
 * - USER Profile: PK="USER#{email}", SK="METADATA"
 * - PROJECT Item: PK="USER#{email}", SK="PROJECT#{uuid}"
 * 
 * Query Efficiency:
 * - O(1) Fetching User Settings via Key
 * - O(log N) Fetching all User Projects via `begins_with(sk, 'PROJECT#')`
 * 
 * No Global Secondary Indexes (GSIs) are needed for the current MVP as all 
 * access patterns are intrinsically satisfied by the primary key hierarchy.
 */

const region = process.env.NEXT_PUBLIC_AWS_REGION || "ap-south-2";

// Ensure we don't crash if keys are missing (though API routes will fail when called)
const client = new DynamoDBClient({
    region,
    credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID || "MISSING",
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || "MISSING",
    },
});

export const ddbDocClient = DynamoDBDocumentClient.from(client, {
    marshallOptions: {
        convertEmptyValues: true,
        removeUndefinedValues: true,
        convertClassInstanceToMap: true,
    },
    unmarshallOptions: {
        wrapNumbers: false,
    },
});

export const TABLE_NAME = process.env.DYNAMODB_TABLE_NAME || "SwiftDoc-Data";
