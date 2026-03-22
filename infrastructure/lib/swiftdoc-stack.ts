import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as cognito from 'aws-cdk-lib/aws-cognito';
import * as kms from 'aws-cdk-lib/aws-kms';

export class SwiftDocStack extends cdk.Stack {
    constructor(scope: Construct, id: string, props?: cdk.StackProps) {
        super(scope, id, props);

        // 1. KMS Key for At-Rest API Key Encryption
        const appKey = new kms.Key(this, 'SwiftDocAppKey', {
            enableKeyRotation: true,
            description: 'Used to encrypt user BYOK API Keys',
            removalPolicy: cdk.RemovalPolicy.RETAIN,
        });

        // 2. DynamoDB Single-Table Design
        const dataTable = new dynamodb.Table(this, 'SwiftDocData', {
            tableName: 'SwiftDoc-Data',
            partitionKey: { name: 'pk', type: dynamodb.AttributeType.STRING },
            sortKey: { name: 'sk', type: dynamodb.AttributeType.STRING },
            billingMode: dynamodb.BillingMode.PAY_PER_REQUEST, // Serverless free-tier optimized
            encryption: dynamodb.TableEncryption.AWS_MANAGED,
            removalPolicy: cdk.RemovalPolicy.RETAIN, // NEVER DESTROY IN PROD
        });

        // 3. Document Exports S3 Bucket
        const exportsBucket = new s3.Bucket(this, 'SwiftDocExports', {
            bucketName: `swiftdoc-exports-\${this.account}-\${this.region}`,
            blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
            encryption: s3.BucketEncryption.S3_MANAGED,
            enforceSSL: true,
            lifecycleRules: [{
                expiration: cdk.Duration.days(7), // Auto-delete temporary exports
            }],
            removalPolicy: cdk.RemovalPolicy.DESTROY,
            autoDeleteObjects: true,
            cors: [{
                allowedMethods: [s3.HttpMethods.GET],
                allowedOrigins: ['*'], // Or limit to exactly the Amplify domain
                allowedHeaders: ['*'],
            }],
        });

        // 4. Cognito User Pool
        const userPool = new cognito.UserPool(this, 'SwiftDocUsers', {
            userPoolName: 'swiftdoc-auth-pool',
            selfSignUpEnabled: true,
            signInAliases: { email: true },
            autoVerify: { email: true },
            passwordPolicy: {
                minLength: 8,
                requireLowercase: true,
                requireUppercase: true,
                requireDigits: true,
                requireSymbols: false,
            },
        });

        const userPoolClient = new cognito.UserPoolClient(this, 'SwiftDocWebClient', {
            userPool,
            authFlows: {
                userSrp: true,
            },
            preventUserExistenceErrors: true,
        });

        // Outputs for .env.local
        new cdk.CfnOutput(this, 'UserPoolId', { value: userPool.userPoolId });
        new cdk.CfnOutput(this, 'UserPoolClientId', { value: userPoolClient.userPoolClientId });
        new cdk.CfnOutput(this, 'TableName', { value: dataTable.tableName });
        new cdk.CfnOutput(this, 'ExportsBucketName', { value: exportsBucket.bucketName });
        new cdk.CfnOutput(this, 'KmsKeyId', { value: appKey.keyId });
    }
}
