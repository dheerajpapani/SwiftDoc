# SwiftDoc - Security & Data Protection Architecture

This document outlines the enterprise-grade security protocols implemented in SwiftDoc to protect user data and sensitive "Bring Your Own Key" (BYOK) credentials.

## 🔒 Data-At-Rest Protection (AWS KMS)

All sensitive user-provided API keys (OpenAI, Anthropic, etc.) are encrypted before being persisted to DynamoDB.

- **Encryption Engine**: AWS Key Management Service (KMS).
- **Algorithm**: Symmetric encryption using the AWS Master Key.
- **Protocol**:
  1.  **Ingress**: When a user updates their settings, the raw key is sent over HTTPS to the `/api/user` endpoint.
  2.  **Encryption**: The serverless backend calls `kms:Encrypt` to transform the raw key into a ciphertext blob.
  3.  **Persistence**: Only the encrypted Base64-encoded ciphertext is stored in the `aiKey` attribute of the `SwiftDoc-Data` DynamoDB table.
  4.  **Egress**: When performing AI generation, the backend retrieves the ciphertext and calls `kms:Decrypt` "on-the-fly" within the secure server environment.
  5.  **Masking**: The `/api/user` GET route never returns the decrypted key; it returns a masked string (e.g., `sk-....[ENCRYPTED]`) to the frontend.

## 🌐 Data-In-Transit Security

- **End-to-End TLS**: All communication between the client, server, and AWS services is forced over HTTPS (TLS 1.2+).
- **Auth Isolation**: User sessions are managed via **AWS Cognito** with cryptographically signed JWT tokens.

## 🛡️ IAM & Access Control

- **Polcy of Least Privilege**: The `SwiftDoc-Serverless` IAM user is restricted to specific ARNs for DynamoDB tables, S3 buckets, and KMS keys.
- **Serverless Isolation**: API keys are decrypted only in the transient memory of the Next.js Route Handler and are never written to server logs or temporary files.

---
*Last Hardened: 2026-03-22 (Phase 11 Compliance)*
